"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { getMasteryThreshold } from "@/features/settings";
import { db } from "@/db";
import { auth } from "@/lib/auth";

import { computeNextMastery } from "../mastery";
import { revalidateKeys } from "../revalidate-keys";
import { attempts, questionMastery } from "../schema";

/**
 * recordAttempt（AD-8 唯一判分 mutation / FR-27 / FR-32）：
 * 屏幕自報與紙本批改共用本入口；單個 drizzle 事務內寫 attempt + upsert
 * question_mastery，閾值從 settings 讀（AD-11 經 index 導出面）。
 * 本文件**沒有**任何 attempts 的 update/delete 路徑——append-only（AD-8）。
 */

const recordAttemptSchema = z.object({
  questionId: z.uuid("questionId 須為 UUID"),
  variantId: z.uuid().nullish(),
  result: z.enum(["G", "R"]),
  source: z.enum(["screen", "paper"]),
});

export type RecordAttemptInput = {
  questionId: string;
  variantId?: string | null;
  result: "G" | "R";
  source: "screen" | "paper";
};

export type RecordAttemptResult =
  | {
      ok: true;
      streak: number;
      mastered: boolean;
      /** 本次自報是否正好達成消滅（用於「已消滅」反饋，FR-28）。 */
      justMastered: boolean;
      threshold: number;
    }
  | { ok: false; error: string };

export async function recordAttempt(
  input: RecordAttemptInput,
): Promise<RecordAttemptResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "請先登入後再記錄作答" };
  const userId = session.user.id;

  const parsed = recordAttemptSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "作答數據不正確" };
  }
  const { questionId, variantId, result, source } = parsed.data;

  const threshold = await getMasteryThreshold(userId);
  const now = new Date();

  try {
    const outcome = await db.transaction(async (tx) => {
      const [prevRow] = await tx
        .select()
        .from(questionMastery)
        .where(
          and(
            eq(questionMastery.userId, userId),
            eq(questionMastery.questionId, questionId),
          ),
        )
        .limit(1);

      const prevState = prevRow
        ? {
            streak: prevRow.streak,
            mastered: prevRow.mastered,
            masteredAt: prevRow.masteredAt,
            updatedAt: prevRow.updatedAt,
          }
        : null;

      const next = computeNextMastery(prevState, result, threshold, now);

      // 事務內兩寫：先落 append-only 軌跡，再 upsert 物化掌握狀態（AD-8）。
      await tx.insert(attempts).values({
        userId,
        questionId,
        variantId: variantId ?? null,
        result,
        source,
      });
      await tx
        .insert(questionMastery)
        .values({
          userId,
          questionId,
          streak: next.streak,
          mastered: next.mastered,
          masteredAt: next.masteredAt,
          updatedAt: next.updatedAt,
        })
        .onConflictDoUpdate({
          target: [questionMastery.userId, questionMastery.questionId],
          set: {
            streak: next.streak,
            mastered: next.mastered,
            masteredAt: next.masteredAt,
            updatedAt: next.updatedAt,
          },
        });

      return { next, wasMastered: prevState?.mastered ?? false };
    });

    revalidatePath(revalidateKeys.practiceQuestion(questionId));
    revalidatePath(revalidateKeys.home);

    return {
      ok: true,
      streak: outcome.next.streak,
      mastered: outcome.next.mastered,
      justMastered: outcome.next.mastered && !outcome.wasMastered,
      threshold,
    };
  } catch {
    // FK RESTRICT 命中：母題不存在（已被管理員軟刪的題仍存在行，不會命中）。
    return { ok: false, error: "題目不存在，無法記錄作答" };
  }
}
