import { z } from "zod";

/**
 * 投票核心規則（FR-35 / spec B5 / [A10]）：一人一票、可改、可取消。
 * 編排函數 applyVote 以 deps 注入數據面（db 接線見 actions/set-vote.ts 的
 * createDbVoteDeps，單測以內存替身驅動本文件——不觸 db/env），
 * Server Action 側只補會話檢查與 revalidate（AD-1 / AD-11）。
 *
 * 邊界（票 01 驗收 / spec B7）：
 * - origin='official' 的題目服務端拒絕投票（官方維護，社群頂踩無意義）；
 * - 非 public（私人）或不存在/已下架的題目一律拒絕（投票是題庫瀏覽的
 *   社群信號，私人題不在題庫範圍）；
 * - value ∈ {1, -1, 0}：0 = 取消（刪行；votes 表 check 約束 value ∈ {1,-1}，
 *   不落 0 值行）；同值重投冪等不寫。
 */

const setVoteInputSchema = z.object({
  questionId: z.uuid(),
  value: z.union([z.literal(1), z.literal(-1), z.literal(0)]),
});

export type VoteValue = 1 | -1 | 0;

export type SetVoteInput = z.input<typeof setVoteInputSchema>;

export type SetVoteResult =
  | { ok: true; myVote: VoteValue }
  | { ok: false; error: string };

/** 投票目標題的服務端裁定快照（status='active' 由讀側過濾，null=不存在/已下架）。 */
export type VoteQuestionSnapshot = {
  origin: "official" | "community" | "ai";
  visibility: "private" | "public";
};

export type VoteDeps = {
  getQuestionSnapshot(questionId: string): Promise<VoteQuestionSnapshot | null>;
  getCurrentVote(userId: string, questionId: string): Promise<VoteValue>;
  upsertVote(
    userId: string,
    questionId: string,
    value: Exclude<VoteValue, 0>,
  ): Promise<void>;
  deleteVote(userId: string, questionId: string): Promise<void>;
};

export async function applyVote(
  userId: string,
  input: SetVoteInput,
  deps: VoteDeps,
): Promise<SetVoteResult> {
  const parsed = setVoteInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "輸入格式不正確" };
  }
  const { questionId, value } = parsed.data;

  const question = await deps.getQuestionSnapshot(questionId);
  if (!question) {
    return { ok: false, error: "題目不存在或已下架" };
  }
  if (question.visibility !== "public") {
    return { ok: false, error: "私人題目不開放投票" };
  }
  if (question.origin === "official") {
    return { ok: false, error: "官方題目由官方維護，不開放投票" };
  }

  const current = await deps.getCurrentVote(userId, questionId);

  // 冪等：同值重投不寫（一人一票、可改——重複點同一票無副作用）。
  if (value === current) {
    return { ok: true, myVote: current };
  }

  if (value === 0) {
    // 取消：刪行（表約束不存 0 值）；無票時此分支不可達（value===current 已返回）。
    await deps.deleteVote(userId, questionId);
  } else {
    await deps.upsertVote(userId, questionId, value);
  }
  return { ok: true, myVote: value };
}
