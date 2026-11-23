import { describe, expect, it } from "vitest";

import {
  applyVote,
  type VoteDeps,
  type SetVoteInput,
  type VoteQuestionSnapshot,
  type VoteValue,
} from "./vote";

/**
 * 投票邊界單測（票 01 / spec B7 / FR-35 [A10]）：以內存替身 deps 驅動
 * applyVote 編排，覆蓋——official 拒絕、私人/下架題拒絕、輸入校驗、
 * 首投 upsert、改票、0=取消（刪行）、同值重投冪等（不觸發任何寫入）。
 * db 會話/revalidate 接線在 actions/set-vote.ts（Action 層薄殼，不入單測）。
 */

type DepsState = {
  question: VoteQuestionSnapshot | null;
  currentVote: VoteValue;
  upserts: Array<{ userId: string; questionId: string; value: 1 | -1 }>;
  deletes: Array<{ userId: string; questionId: string }>;
};

function makeDeps(overrides: Partial<DepsState> = {}): {
  deps: VoteDeps;
  state: DepsState;
} {
  const state: DepsState = {
    question: { origin: "community", visibility: "public" },
    currentVote: 0,
    upserts: [],
    deletes: [],
    ...overrides,
  };
  const deps: VoteDeps = {
    getQuestionSnapshot: async () => state.question,
    getCurrentVote: async () => state.currentVote,
    upsertVote: async (userId, questionId, value) => {
      state.upserts.push({ userId, questionId, value });
      state.currentVote = value;
    },
    deleteVote: async (userId, questionId) => {
      state.deletes.push({ userId, questionId });
      state.currentVote = 0;
    },
  };
  return { deps, state };
}

const USER = "user-1";
const QUESTION_ID = "0b8f9e6a-3c1d-4a2b-9e5f-1a2b3c4d5e6f";

function vote(value: 1 | -1 | 0): SetVoteInput {
  return { questionId: QUESTION_ID, value };
}

describe("applyVote 邊界（spec B7）", () => {
  it("official 題服務端拒絕，不產生任何寫入", async () => {
    const { deps, state } = makeDeps({
      question: { origin: "official", visibility: "public" },
    });

    const result = await applyVote(USER, vote(1), deps);

    expect(result).toEqual({
      ok: false,
      error: "官方題目由官方維護，不開放投票",
    });
    expect(state.upserts).toHaveLength(0);
    expect(state.deletes).toHaveLength(0);
  });

  it("私人題拒絕投票（投票是題庫瀏覽的社群信號）", async () => {
    const { deps, state } = makeDeps({
      question: { origin: "community", visibility: "private" },
    });

    const result = await applyVote(USER, vote(-1), deps);

    expect(result.ok).toBe(false);
    expect(state.upserts).toHaveLength(0);
  });

  it("不存在/已下架（快照為 null）拒絕投票", async () => {
    const { deps, state } = makeDeps({ question: null });

    const result = await applyVote(USER, vote(1), deps);

    expect(result.ok).toBe(false);
    expect(state.upserts).toHaveLength(0);
  });

  it("非法輸入（value=2、questionId 非 uuid）格式拒絕", async () => {
    const { deps, state } = makeDeps();

    const badValue = await applyVote(USER, {
      questionId: QUESTION_ID,
      value: 2 as unknown as 1,
    }, deps);
    const badId = await applyVote(USER, {
      questionId: "not-a-uuid",
      value: 1,
    }, deps);

    expect(badValue.ok).toBe(false);
    expect(badId.ok).toBe(false);
    expect(state.upserts).toHaveLength(0);
    expect(state.deletes).toHaveLength(0);
  });

  it("首投：0 → 1 upsert 一票，回傳 myVote=1", async () => {
    const { deps, state } = makeDeps({ currentVote: 0 });

    const result = await applyVote(USER, vote(1), deps);

    expect(result).toEqual({ ok: true, myVote: 1 });
    expect(state.upserts).toEqual([
      { userId: USER, questionId: QUESTION_ID, value: 1 },
    ]);
    expect(state.deletes).toHaveLength(0);
  });

  it("改票：1 → -1 upsert 覆蓋為新值（一人一票、可改）", async () => {
    const { deps, state } = makeDeps({ currentVote: 1 });

    const result = await applyVote(USER, vote(-1), deps);

    expect(result).toEqual({ ok: true, myVote: -1 });
    expect(state.upserts).toEqual([
      { userId: USER, questionId: QUESTION_ID, value: -1 },
    ]);
    expect(state.deletes).toHaveLength(0);
  });

  it("切換取消：1 → 0 刪行，回傳 myVote=0", async () => {
    const { deps, state } = makeDeps({ currentVote: 1 });

    const result = await applyVote(USER, vote(0), deps);

    expect(result).toEqual({ ok: true, myVote: 0 });
    expect(state.deletes).toEqual([{ userId: USER, questionId: QUESTION_ID }]);
    expect(state.upserts).toHaveLength(0);
  });

  it("冪等：同值重投（1 → 1）不觸發任何寫入", async () => {
    const { deps, state } = makeDeps({ currentVote: 1 });

    const result = await applyVote(USER, vote(1), deps);

    expect(result).toEqual({ ok: true, myVote: 1 });
    expect(state.upserts).toHaveLength(0);
    expect(state.deletes).toHaveLength(0);
  });

  it("冪等：未投時取消（0 → 0）不觸發任何寫入", async () => {
    const { deps, state } = makeDeps({ currentVote: 0 });

    const result = await applyVote(USER, vote(0), deps);

    expect(result).toEqual({ ok: true, myVote: 0 });
    expect(state.upserts).toHaveLength(0);
    expect(state.deletes).toHaveLength(0);
  });
});
