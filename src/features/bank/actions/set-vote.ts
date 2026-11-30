"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { auth } from "@/features/auth";

import { revalidateKeys } from "../revalidate-keys";
import { questions, votes } from "../schema";
import {
  applyVote,
  type SetVoteInput,
  type SetVoteResult,
  type VoteDeps,
} from "../vote";

/**
 * setVote —— 題庫頂/踩投票（FR-35 / spec B5）：題庫瀏覽頁對 community/ai
 * 公開題的一人一票（1=頂、-1=踩、0=取消）。官方題服務端拒絕；會話與
 * revalidate 在本 Action 層，規則編排見 ../vote.ts（applyVote，單測覆蓋面）。
 */

/** db 接線的默認 deps（AD-11：全部帶 userId 謂詞；題目快照限 status='active'）。 */
function createDbVoteDeps(): VoteDeps {
  return {
    async getQuestionSnapshot(questionId) {
      const [row] = await db
        .select({
          origin: questions.origin,
          visibility: questions.visibility,
        })
        .from(questions)
        .where(
          and(eq(questions.id, questionId), eq(questions.status, "active")),
        )
        .limit(1);
      return row ?? null;
    },
    async getCurrentVote(userId, questionId) {
      const [row] = await db
        .select({ value: votes.value })
        .from(votes)
        .where(and(eq(votes.userId, userId), eq(votes.questionId, questionId)))
        .limit(1);
      return (row?.value as 1 | -1 | 0 | undefined) ?? 0;
    },
    async upsertVote(userId, questionId, value) {
      await db
        .insert(votes)
        .values({ userId, questionId, value })
        .onConflictDoUpdate({
          target: [votes.userId, votes.questionId],
          set: { value, updatedAt: new Date() },
        });
    },
    async deleteVote(userId, questionId) {
      await db
        .delete(votes)
        .where(and(eq(votes.userId, userId), eq(votes.questionId, questionId)));
    },
  };
}

export async function setVote(input: SetVoteInput): Promise<SetVoteResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return { ok: false, error: "請先登入" };
  }

  try {
    const result = await applyVote(session.user.id, input, createDbVoteDeps());
    if (result.ok) {
      revalidatePath(revalidateKeys.bank);
    }
    return result;
  } catch (error) {
    console.error("[bank] setVote failed:", error);
    return { ok: false, error: "投票失敗，請重試" };
  }
}
