import { and, asc, eq } from "drizzle-orm";

import type { DbExecutor } from "@/db";

import type { ExamGoal } from "./queries";
import { examGoals } from "./schema";

/**
 * goals 領域寫入器（AD-3 / AD-11 / AD-12）：非 "use server" 純服務端事務核。
 * 所有查詢與寫入均帶 userId 謂詞；is_recent 的清除/遞補/釘選均在同一 tx 內完成。
 */
async function listGoalsInTx(
  tx: DbExecutor,
  userId: string,
): Promise<ExamGoal[]> {
  const rows = await tx
    .select()
    .from(examGoals)
    .where(eq(examGoals.userId, userId))
    .orderBy(asc(examGoals.date), asc(examGoals.createdAt));

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    date: row.date,
    goalTopics: row.goalTopics,
    isRecent: row.isRecent,
  }));
}

export async function getEffectiveRecentGoalInTx(
  tx: DbExecutor,
  userId: string,
  todayIso: string,
): Promise<{ id: string; goalTopics: string[] } | null> {
  const goals = await listGoalsInTx(tx, userId);
  if (goals.length === 0) return null;

  const active =
    goals.find((g) => g.isRecent) ??
    goals.find((g) => g.date >= todayIso) ??
    goals[goals.length - 1] ??
    null;

  return active ? { id: active.id, goalTopics: [...active.goalTopics] } : null;
}

export async function saveExamGoalInTx(
  tx: DbExecutor,
  params: {
    userId: string;
    goalId: string | null;
    name: string;
    date: string;
    goalTopics: string[];
    now: Date;
  },
): Promise<{ id: string } | null> {
  const { userId, goalId, name, date, goalTopics, now } = params;

  if (goalId === null) {
    const existing = await listGoalsInTx(tx, userId);
    const isRecent = existing.length === 0;
    const [row] = await tx
      .insert(examGoals)
      .values({ userId, name, date, goalTopics, isRecent })
      .returning({ id: examGoals.id });
    return row ? { id: row.id } : null;
  }

  const updated = await tx
    .update(examGoals)
    .set({ name, date, goalTopics, updatedAt: now })
    .where(and(eq(examGoals.id, goalId), eq(examGoals.userId, userId)))
    .returning({ id: examGoals.id });

  return updated[0] ? { id: updated[0].id } : null;
}

export async function deleteExamGoalInTx(
  tx: DbExecutor,
  params: {
    userId: string;
    goalId: string;
    todayIso: string;
    now: Date;
  },
): Promise<{ deleted: boolean }> {
  const { userId, goalId, todayIso, now } = params;

  const deleted = await tx
    .delete(examGoals)
    .where(and(eq(examGoals.id, goalId), eq(examGoals.userId, userId)))
    .returning({ isRecent: examGoals.isRecent });

  if (deleted.length === 0) return { deleted: false };

  if (deleted[0]?.isRecent) {
    const rest = await listGoalsInTx(tx, userId);
    if (rest.length > 0) {
      const target =
        rest.find((g) => g.date >= todayIso) ?? rest[rest.length - 1];
      if (target) {
        await tx
          .update(examGoals)
          .set({ isRecent: true, updatedAt: now })
          .where(
            and(eq(examGoals.id, target.id), eq(examGoals.userId, userId)),
          );
      }
    }
  }

  return { deleted: true };
}

export async function pinRecentExamGoalInTx(
  tx: DbExecutor,
  params: {
    userId: string;
    goalId: string;
    now: Date;
  },
): Promise<{ found: boolean }> {
  const { userId, goalId, now } = params;

  const owned = await tx
    .select({ id: examGoals.id })
    .from(examGoals)
    .where(and(eq(examGoals.id, goalId), eq(examGoals.userId, userId)))
    .limit(1);

  if (owned.length === 0) return { found: false };

  await tx
    .update(examGoals)
    .set({ isRecent: false, updatedAt: now })
    .where(and(eq(examGoals.userId, userId), eq(examGoals.isRecent, true)));

  await tx
    .update(examGoals)
    .set({ isRecent: true, updatedAt: now })
    .where(and(eq(examGoals.id, goalId), eq(examGoals.userId, userId)));

  return { found: true };
}
