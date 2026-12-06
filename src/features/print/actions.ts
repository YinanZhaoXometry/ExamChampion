"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { auth } from "@/features/auth";
import { getQuestionForUser } from "@/features/bank";

import { PRINT_SESSION_MAX_QUESTIONS } from "./pick";
import { revalidateKeys } from "./revalidate-keys";
import { printSessionItems, printSessions } from "./schema";

/**
 * print 葉動作層（AD-1 / epic 07）：
 * - createSession：三入口（book 批量 / bank 單題 / print 選題器）共用建會話口（phase 11 起首頁主角卡是第四個；題數上限與各選題入口同在 pick.ts）；
 * - finishSession：手動提前標記完成；
 * - 逐題批改（屬 Learning Transition：同步更新紅綠燈、消滅進度與推薦快照）
 *   統一走 `features/transitions` 的 `recordAttempt`，底層在單一事務內調用
 *   `print.gradePrintSessionItemInTx` + `practice.recordAttemptInTx`。
 */

const createSessionInputSchema = z.object({
  questionIds: z
    .array(z.uuid("questionId 須為 UUID"))
    .min(1, "至少選擇一道題目")
    .max(PRINT_SESSION_MAX_QUESTIONS, `一次最多列印 ${PRINT_SESSION_MAX_QUESTIONS} 題`),
});

export type CreateSessionInput = z.input<typeof createSessionInputSchema>;

export type CreateSessionResult =
  | { ok: true; sessionId: string }
  | { ok: false; error: string };

function taipeiMonthDay(now: Date): string {
  return new Intl.DateTimeFormat("zh-TW", {
    timeZone: "Asia/Taipei",
    month: "long",
    day: "numeric",
  }).format(now);
}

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

  const questionIds = [...new Set(parsed.data.questionIds)];

  try {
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

const finishSessionInputSchema = z.object({
  sessionId: z.uuid("sessionId 須為 UUID"),
});

export type FinishSessionInput = z.input<typeof finishSessionInputSchema>;

export type FinishSessionResult =
  | { ok: true }
  | { ok: false; error: string };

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
