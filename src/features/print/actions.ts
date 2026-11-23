"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { and, eq, isNull } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { auth } from "@/lib/auth";
import { getQuestionForUser } from "@/features/bank";
import {
  recordAttempt,
  type RecordAttemptResult,
} from "@/features/practice";

import { revalidateKeys } from "./revalidate-keys";
import { printSessionItems, printSessions } from "./schema";

/**
 * print 動作層（AD-1 / epic 07 spec B2/B4 / ticket 01）：全部 mutation 走
 * Server Action。
 * - createSession：三入口（book 批量 / bank 單題 / print 選題器）共用的
 *   唯一建會話口；標題自動「紙本練習 · M月D日 · N 題」（亞洲/台北日曆）；
 *   只收錄對本人可見的題（AD-11 userId 謂詞，防他人 private 題 id 注入）。
 * - markResult（FR-32 / AD-8 唯一判分紀律）：**先調 practice 的 recordAttempt
 *   導出**（與屏幕自報同一 Server Action、同一事務寫 attempt+question_mastery，
 *   非複製邏輯），成功後才寫本 feature 的 session_items.result 登記列；
 *   全部題批改完 → status='done'（完成態派生：items 全批改，spec B4/F15）。
 *   改判 = 再按一次 對/錯：attempt 追加新條（append-only，糾錯恆為新增），
 *   登記列覆寫。
 * - finishSession：手動提前完成（spec B6 頭部「完成練習」）。
 */

/** 單會話題量上限（同 book 默認本導入上限口徑）。 */
const PRINT_SESSION_MAX_QUESTIONS = 100;

const createSessionInputSchema = z.object({
  questionIds: z
    .array(z.uuid("questionId 須為 UUID"))
    .min(1, "至少選擇一道題目")
    .max(PRINT_SESSION_MAX_QUESTIONS),
});

export type CreateSessionInput = z.input<typeof createSessionInputSchema>;

export type CreateSessionResult =
  | { ok: true; sessionId: string }
  | { ok: false; error: string };

/** 亞洲/台北日曆的「M月D日」（標題用）。 */
function taipeiMonthDay(now: Date): string {
  return new Intl.DateTimeFormat("zh-TW", {
    timeZone: "Asia/Taipei",
    month: "long",
    day: "numeric",
  }).format(now);
}

/** 亞洲/台北日曆日 YYYY-MM-DD（session_date 存儲值）。 */
function taipeiDateString(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Taipei",
  }).format(now);
}

export async function createSession(
  input: CreateSessionInput,
): Promise<CreateSessionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "請先登入" };
  const userId = session.user.id;

  const parsed = createSessionInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "選題數據不正確，請重試",
    };
  }

  // 保序去重：同一題在一份訂正單裡只出現一次（unique(session_id, question_id)）。
  const questionIds = [...new Set(parsed.data.questionIds)];

  try {
    // 只收錄對本人可見的題（公開或本人、active；AD-11 經 bank 唯一讀口）。
    const visibleChecks = await Promise.all(
      questionIds.map((id) => getQuestionForUser(userId, id)),
    );
    const visibleIds = visibleChecks
      .map((q) => q?.id)
      .filter((id): id is string => typeof id === "string");
    if (visibleIds.length === 0) {
      return { ok: false, error: "沒有可列印的題目" };
    }

    const now = new Date();
    const title = `紙本練習 · ${taipeiMonthDay(now)} · ${visibleIds.length} 題`;

    const sessionId = await db.transaction(async (tx) => {
      const [row] = await tx
        .insert(printSessions)
        .values({
          userId,
          title,
          sessionDate: taipeiDateString(now),
        })
        .returning({ id: printSessions.id });

      await tx.insert(printSessionItems).values(
        visibleIds.map((questionId, index) => ({
          sessionId: row.id,
          questionId,
          ordinal: index + 1,
        })),
      );
      return row.id;
    });

    revalidatePath(revalidateKeys.print);
    return { ok: true, sessionId };
  } catch (error) {
    console.error("[print] createSession failed:", error);
    return { ok: false, error: "建立列印練習失敗，請重試" };
  }
}

const markResultInputSchema = z.object({
  sessionId: z.uuid("sessionId 須為 UUID"),
  questionId: z.uuid("questionId 須為 UUID"),
  result: z.enum(["G", "R"]),
});

export type MarkResultInput = z.input<typeof markResultInputSchema>;

export type MarkResultResult =
  | (Extract<RecordAttemptResult, { ok: true }> & { sessionDone: boolean })
  | { ok: false; error: string };

export async function markResult(
  input: MarkResultInput,
): Promise<MarkResultResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "請先登入後再批改" };
  const userId = session.user.id;

  const parsed = markResultInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "批改數據不正確" };
  }
  const { sessionId, questionId, result } = parsed.data;

  // 會話歸屬 + 條目隸屬校驗（userId 謂詞，防跨用戶/跨會話批改）。
  const [item] = await db
    .select({ id: printSessionItems.id })
    .from(printSessionItems)
    .innerJoin(
      printSessions,
      eq(printSessionItems.sessionId, printSessions.id),
    )
    .where(
      and(
        eq(printSessionItems.sessionId, sessionId),
        eq(printSessionItems.questionId, questionId),
        eq(printSessions.userId, userId),
      ),
    )
    .limit(1);
  if (!item) {
    return { ok: false, error: "列印練習或題目不存在" };
  }

  // AD-8 唯一判分 mutation：與屏幕自報同一 recordAttempt（source: "paper"），
  // 內部同事務寫 attempts + question_mastery；失敗即中止，登記列不寫。
  const graded = await recordAttempt({
    questionId,
    result,
    source: "paper",
  });
  if (!graded.ok) return graded;

  // 判分成功後寫會話登記列（改判 = 覆寫 result/graded_at；軌跡側 append-only）。
  await db
    .update(printSessionItems)
    .set({ result, gradedAt: new Date() })
    .where(eq(printSessionItems.id, item.id));

  // 完成態派生（spec B4 / F15）：全部題已批改 → 登記 status='done'。
  const [remaining] = await db
    .select({ id: printSessionItems.id })
    .from(printSessionItems)
    .where(
      and(
        eq(printSessionItems.sessionId, sessionId),
        isNull(printSessionItems.result),
      ),
    )
    .limit(1);
  let sessionDone = false;
  if (!remaining) {
    await db
      .update(printSessions)
      .set({ status: "done" })
      .where(eq(printSessions.id, sessionId));
    sessionDone = true;
  }

  revalidatePath(revalidateKeys.print);
  revalidatePath(revalidateKeys.printSession(sessionId));

  return { ...graded, sessionDone };
}

const finishSessionInputSchema = z.object({
  sessionId: z.uuid("sessionId 須為 UUID"),
});

export type FinishSessionInput = z.input<typeof finishSessionInputSchema>;

export type FinishSessionResult =
  | { ok: true }
  | { ok: false; error: string };

/** 手動提前完成（spec B6「完成練習」）：冪等置 done，不動未批改登記列。 */
export async function finishSession(
  input: FinishSessionInput,
): Promise<FinishSessionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "請先登入" };
  const userId = session.user.id;

  const parsed = finishSessionInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "會話數據不正確，請重試" };
  }
  const { sessionId } = parsed.data;

  const updated = await db
    .update(printSessions)
    .set({ status: "done" })
    .where(
      and(eq(printSessions.id, sessionId), eq(printSessions.userId, userId)),
    )
    .returning({ id: printSessions.id });
  if (updated.length === 0) {
    return { ok: false, error: "列印練習不存在" };
  }

  revalidatePath(revalidateKeys.print);
  revalidatePath(revalidateKeys.printSession(sessionId));
  return { ok: true };
}
