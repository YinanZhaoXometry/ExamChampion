import { describe, expect, it } from "vitest";

import type { LanguageModelV4GenerateResult } from "@ai-sdk/provider";
import { generateText, type LanguageModel } from "ai";
import { MockLanguageModelV4 } from "ai/test";

import {
  RECO_REASON_MAX,
  TIER_LABELS,
  buildRerankPrompt,
  masteryTier,
  orderCandidatesByMastery,
  planSnapshot,
  rerankOrFallback,
  type RecoCandidate,
  type RecoSnapshotRow,
  type RerankContext,
} from "./reco";

/**
 * 智能推薦單測（spec B8 / AD-12）：mock provider 驗證重排編排三路徑——
 * AI 成功 → basis='ai' 快照行；AI 失敗（異常/壞 JSON）→ 整體回退
 * basis='rule' 規則序；未知 questionId 丟棄 + 缺漏補規則序。
 * 掌握維度排序（未掌握 > 未收錄 > 已收錄未消滅）為純函數直測。
 * db 讀寫（候選取數 / 快照落庫）在 recomputeRecommendations 內，依 repo
 * 測試紀律（僅狀態機與 AI 適配器有單測）不入單測。
 */

const CONTEXT: RerankContext = { grade: "小六", goalTopics: ["雞兔同籠"] };

function candidate(
  id: string,
  overrides: Partial<RecoCandidate> = {},
): RecoCandidate {
  return {
    questionId: id,
    stem: `題目 ${id}`,
    grade: "小六",
    matchedTopics: [],
    basis: "年級 小六 相符",
    tier: 1,
    ...overrides,
  };
}

const CANDIDATES: RecoCandidate[] = [
  candidate("q-1", { matchedTopics: ["雞兔同籠"], basis: "年級 小六 相符；命中考點：雞兔同籠" }),
  candidate("q-2"),
  candidate("q-3", { matchedTopics: ["雞兔同籠", "倍數"], basis: "命中考點：雞兔同籠、倍數" }),
];

type RecordedCall = { system: string; prompt: string };

function jsonResponse(text: string): LanguageModelV4GenerateResult {
  return {
    content: [{ type: "text", text }],
    finishReason: { unified: "stop", raw: "stop" },
    usage: {
      inputTokens: {
        total: 10,
        noCache: 10,
        cacheRead: undefined,
        cacheWrite: undefined,
      },
      outputTokens: {
        total: 20,
        text: 20,
        reasoning: undefined,
      },
    },
    warnings: [],
  };
}

/** 單步 mock：返回固定文本並記錄收到的 prompt（重排只有一次模型調用）。 */
function oneStepModel(
  text: string,
  calls: RecordedCall[],
  impl?: "throw" | "text",
): LanguageModel {
  return new MockLanguageModelV4({
    doGenerate: async ({ prompt }) => {
      if (impl === "throw") throw new Error("provider down");
      const messages = prompt as Array<{
        role: string;
        content: string | Array<{ type: string; text?: string }>;
      }>;
      const system = messages.find((m) => m.role === "system")?.content ?? "";
      const userContent =
        messages.find((m) => m.role === "user")?.content ?? [];
      const userText = Array.isArray(userContent)
        ? userContent.map((c) => c.text ?? "").join("")
        : String(userContent);
      calls.push({ system: String(system), prompt: userText });
      return jsonResponse(text);
    },
  });
}

function bases(rows: RecoSnapshotRow[]): ("ai" | "rule")[] {
  return rows.map((r) => r.basis);
}

describe("masteryTier（掌握維度純函數）", () => {
  it("練過未消滅 → 未掌握（最高層）", () => {
    expect(masteryTier({ hasMasteryRecord: true, mastered: false, inBook: true })).toBe(0);
    expect(masteryTier({ hasMasteryRecord: true, mastered: false, inBook: false })).toBe(0);
  });

  it("沒練過：未收錄 → 1；已收錄未消滅 → 2", () => {
    expect(masteryTier({ hasMasteryRecord: false, mastered: false, inBook: false })).toBe(1);
    expect(masteryTier({ hasMasteryRecord: false, mastered: false, inBook: true })).toBe(2);
  });

  it("已消滅 → null（不入候選集，消滅語義）", () => {
    expect(masteryTier({ hasMasteryRecord: true, mastered: true, inBook: true })).toBeNull();
    expect(masteryTier({ hasMasteryRecord: true, mastered: true, inBook: false })).toBeNull();
  });
});

describe("orderCandidatesByMastery（確定性規則序，spec B3）", () => {
  it("層級優先：未掌握 > 未收錄 > 已收錄未消滅；同層命中考點數降序", () => {
    const input = [
      candidate("in-book-untouched", { tier: 1 }), // 已收錄沒練過 → 2
      candidate("fresh", { tier: 1, matchedTopics: ["雞"] }), // 未收錄沒練過 → 1
      candidate("struggling", { tier: 1, matchedTopics: ["雞"] }), // 練過未消滅 → 0
      candidate("fresh-many-topics", { tier: 1, matchedTopics: ["雞", "兔"] }),
    ];
    const ordered = orderCandidatesByMastery(
      input,
      [{ questionId: "struggling", mastered: false }],
      new Set(["in-book-untouched"]),
    );
    expect(ordered.map((c) => c.questionId)).toEqual([
      "struggling", // tier 0
      "fresh-many-topics", // tier 1，命中 2 考點
      "fresh", // tier 1，命中 1 考點
      "in-book-untouched", // tier 2
    ]);
    expect(ordered.map((c) => c.tier)).toEqual([0, 1, 1, 2]);
  });

  it("已消滅（mastered）被剔除出候選集", () => {
    const ordered = orderCandidatesByMastery(
      [candidate("done"), candidate("keep")],
      [{ questionId: "done", mastered: true }],
      new Set(),
    );
    expect(ordered.map((c) => c.questionId)).toEqual(["keep"]);
  });

  it("同層同命中數保持原序（sort 穩定性）", () => {
    const input = [candidate("a"), candidate("b"), candidate("c")];
    const ordered = orderCandidatesByMastery(input, [], new Set());
    expect(ordered.map((c) => c.questionId)).toEqual(["a", "b", "c"]);
  });
});

describe("buildRerankPrompt（純函數，spec B4）", () => {
  it("注入年級、考點、掌握狀態標籤與 id 限制", () => {
    const { system, prompt } = buildRerankPrompt(CONTEXT, CANDIDATES);
    expect(system).toContain("推薦助手");
    expect(prompt).toContain("小六");
    expect(prompt).toContain("雞兔同籠");
    expect(prompt).toContain(`id=q-1 掌握狀態=${TIER_LABELS[1]}`);
    expect(prompt).toContain("標籤=年級:小六、考點:雞兔同籠");
    expect(prompt).toContain(`不超過 ${RECO_REASON_MAX} 字`);
    expect(prompt).toContain('{"ranked":[{"questionId":"...","reason":"..."}]}');
  });
});

describe("rerankOrFallback（mock provider，spec B8 三路徑）", () => {
  it("AI 成功 → 按 LLM 序 basis='ai'，理由 ≤40 字", async () => {
    const calls: RecordedCall[] = [];
    const model = oneStepModel(
      JSON.stringify({
        ranked: [
          { questionId: "q-3", reason: "命中兩個考點且還沒練過，先攻弱點最划算" },
          { questionId: "q-1", reason: "你正在攻雞兔同籠，這題接著練剛剛好，別放棄" },
        ],
      }),
      calls,
    );

    const rows = await rerankOrFallback(CONTEXT, CANDIDATES, { model });

    expect(rows.map((r) => r.questionId)).toEqual(["q-3", "q-1", "q-2"]);
    expect(bases(rows)).toEqual(["ai", "ai", "rule"]); // 缺漏補規則序，如實標 rule
    expect(rows.map((r) => r.rank)).toEqual([1, 2, 3]);
    expect(rows[0]!.reason.length).toBeLessThanOrEqual(RECO_REASON_MAX);
    expect(calls.length).toBe(1);
    expect(calls[0]!.prompt).toContain("q-1");
  });

  it("未知 questionId 丟棄、重複丟棄，缺漏補規則序（B3 自檢）", async () => {
    const model = oneStepModel(
      JSON.stringify({
        ranked: [
          { questionId: "ghost-id", reason: "不在候選裡" },
          { questionId: "q-2", reason: "新題先試水溫" },
          { questionId: "q-2", reason: "重複行" },
        ],
      }),
      [],
    );

    const rows = await rerankOrFallback(CONTEXT, CANDIDATES, { model });

    expect(rows.map((r) => r.questionId)).toEqual(["q-2", "q-1", "q-3"]);
    expect(bases(rows)).toEqual(["ai", "rule", "rule"]);
    // 快照 questionId 全部 ⊆ 候選集（ticket 01 驗收項）。
    const candidateIds = new Set(CANDIDATES.map((c) => c.questionId));
    for (const r of rows) expect(candidateIds.has(r.questionId)).toBe(true);
  });

  it("AI 異常（provider throw）→ 整體回退規則序 basis='rule'，絕不拋出", async () => {
    const model = oneStepModel("", [], "throw");

    const rows = await rerankOrFallback(CONTEXT, CANDIDATES, { model });

    expect(rows.map((r) => r.questionId)).toEqual(["q-1", "q-2", "q-3"]);
    expect(bases(rows)).toEqual(["rule", "rule", "rule"]);
    expect(rows[0]!.reason).toBe(CANDIDATES[0]!.basis);
  });

  it("AI 輸出非 JSON / 缺字段（zod 不過）→ 同樣回退規則序", async () => {
    const badJson = await rerankOrFallback(
      CONTEXT,
      CANDIDATES,
      { model: oneStepModel("這不是 JSON", []) },
    );
    expect(bases(badJson)).toEqual(["rule", "rule", "rule"]);

    const missingField = await rerankOrFallback(
      CONTEXT,
      CANDIDATES,
      { model: oneStepModel(JSON.stringify({ ranked: [{ questionId: "q-1" }] }), []) },
    );
    expect(bases(missingField)).toEqual(["rule", "rule", "rule"]);
  });

  it("未配置 AI_API_KEY（不傳 model）→ 同樣回退規則序，絕不拋出（phase 6：鍵可選）", async () => {
    const previous = process.env.AI_API_KEY;
    delete process.env.AI_API_KEY;
    try {
      const rows = await rerankOrFallback(CONTEXT, CANDIDATES, {});
      expect(rows.map((r) => r.questionId)).toEqual(["q-1", "q-2", "q-3"]);
      expect(bases(rows)).toEqual(["rule", "rule", "rule"]);
    } finally {
      if (previous !== undefined) process.env.AI_API_KEY = previous;
    }
  });
});

describe("planSnapshot（純函數）", () => {
  it("rerank = null → 規則序 rule 快照（推薦區永不空的前半）", () => {
    const rows = planSnapshot(CANDIDATES, null);
    expect(rows.map((r) => r.questionId)).toEqual(["q-1", "q-2", "q-3"]);
    expect(bases(rows)).toEqual(["rule", "rule", "rule"]);
    expect(rows[2]!.rank).toBe(3);
  });

  it("超長理由截斷到 RECO_REASON_MAX（B4 硬上限）", () => {
    const long = "這是一句超過四十字的推薦理由".repeat(5);
    const rows = planSnapshot(CANDIDATES, {
      ranked: [{ questionId: "q-1", reason: long }],
    });
    expect(rows[0]!.reason.length).toBe(RECO_REASON_MAX);
    expect(rows[0]!.reason).toBe(long.slice(0, RECO_REASON_MAX));
  });
});

// 防禦性引用：保證 generateText 與本測試同一 SDK 實例（版本漂移時顯式可見）。
void generateText;
