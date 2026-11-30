import { and, asc, eq } from "drizzle-orm";

import type { DbExecutor } from "@/db";

import {
  computeNextMastery,
  recomputeMasteryFromAttempts,
  type MasteryState,
} from "./mastery";
import { attempts, questionMastery } from "./schema";

/**
 * practice 領域寫入器（AD-3 / AD-8）：非 "use server" 純服務端寫入核。
 * - attempts 嚴格 append-only（僅 insert，永不 update/delete）；
 * - question_mastery 僅經本文件單一 upsert 路徑物化；
 * - 屏幕自報、紙本批改、設定閾值變更後的重放一律由 transitions 在同事務內調用。
 */

async function upsertQuestionMasteryRow(
  tx: DbExecutor,
  userId: string,
  questionId: string,
  state: MasteryState,
): Promise<void> {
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

export async function recordAttemptInTx(
  tx: DbExecutor,
  params: {
    userId: string;
    questionId: string;
    variantId: string | null;
    result: "G" | "R";
    source: "screen" | "paper";
    threshold: number;
    now: Date;
  },
): Promise<{ streak: number; mastered: boolean; justMastered: boolean }> {
  const { userId, questionId, variantId, result, source, threshold, now } =
    params;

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

  const prevState: MasteryState | null = prevRow
    ? {
        streak: prevRow.streak,
        mastered: prevRow.mastered,
        masteredAt: prevRow.masteredAt,
        updatedAt: prevRow.updatedAt,
      }
    : null;

  const next = computeNextMastery(prevState, result, threshold, now);

  await tx.insert(attempts).values({
    userId,
    questionId,
    variantId,
    result,
    source,
  });

  await upsertQuestionMasteryRow(tx, userId, questionId, next);

  const wasMastered = prevState?.mastered ?? false;
  return {
    streak: next.streak,
    mastered: next.mastered,
    justMastered: next.mastered && !wasMastered,
  };
}

export async function replayMasteryInTx(
  tx: DbExecutor,
  userId: string,
  threshold: number,
): Promise<number> {
  const rows = await tx
    .select({
      questionId: attempts.questionId,
      result: attempts.result,
      createdAt: attempts.createdAt,
    })
    .from(attempts)
    .where(eq(attempts.userId, userId))
    .orderBy(asc(attempts.createdAt));

  const states = recomputeMasteryFromAttempts(userId, rows, threshold);

  for (const [questionId, state] of states) {
    await upsertQuestionMasteryRow(tx, userId, questionId, state);
  }

  return states.size;
}
