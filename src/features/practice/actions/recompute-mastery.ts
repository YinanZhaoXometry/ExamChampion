"use server";

import { headers } from "next/headers";
import { asc, eq } from "drizzle-orm";

import { getMasteryThreshold } from "@/features/settings";
import { db } from "@/db";
import { auth } from "@/lib/auth";

import { recomputeMasteryFromAttempts } from "../mastery";
import { attempts, questionMastery } from "../schema";

/**
 * recomputeMastery（AD-8 / spec B4）：全量重建單用戶 question_mastery。
 * attempts 不可變 → 掌握狀態永遠可由軌跡重放得出；閾值變更後調用本函數
 * 即以新閾值刷新全部物化行（epic 05 settings 接線：在同一事務內調用——
 * 屆時按「調用點適配」規則把本次的獨立事務版改為接收調用方 tx 的變體）。
 */
export type RecomputeMasteryResult =
  | { ok: true; rebuilt: number }
  | { ok: false; error: string };

export async function recomputeMastery(): Promise<RecomputeMasteryResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "請先登入" };
  const userId = session.user.id;

  const threshold = await getMasteryThreshold(userId);

  const rows = await db
    .select({
      questionId: attempts.questionId,
      result: attempts.result,
      createdAt: attempts.createdAt,
    })
    .from(attempts)
    .where(eq(attempts.userId, userId))
    .orderBy(asc(attempts.createdAt));

  const states = recomputeMasteryFromAttempts(userId, rows, threshold);

  await db.transaction(async (tx) => {
    for (const [questionId, state] of states) {
      await tx
        .insert(questionMastery)
        .values({
          userId,
          questionId,
          streak: state.streak,
          mastered: state.mastered,
          masteredAt: state.masteredAt,
          updatedAt: state.updatedAt,
        })
        .onConflictDoUpdate({
          target: [questionMastery.userId, questionMastery.questionId],
          set: {
            streak: state.streak,
            mastered: state.mastered,
            masteredAt: state.masteredAt,
            updatedAt: state.updatedAt,
          },
        });
    }
  });

  return { ok: true, rebuilt: states.size };
}
