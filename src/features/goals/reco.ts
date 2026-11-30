import { Output, generateText, type LanguageModel } from "ai";
import { z } from "zod";

import { textModel } from "@/lib/ai";

/**
 * 智能推薦核（AD-12 / spec B3..B8）——**純函數 + LLM 編排，零 db 依賴**
 * （同 practice/mastery.ts 拆分紀律：單測可在無 env/無 db 環境直引本模塊）。
 * LLM 只在候選集**內**重排與給推薦理由（structured output，僅服務端）；
 * 自檢 = questionId ⊆ 候選集（未知丟棄）；LLM 異常/自檢失敗整體回退規則序
 * （basis='rule'，推薦區永不空）。LLM 永不在渲染路徑上——重算由
 * reco-service.ts 的 recomputeRecommendations 在觸發點離線驅動（B2）。
 * LLM 調用全走 @/lib/ai（AD-5 唯一接縫，模型名 env 注入）；測試注入
 * mock model（同 generation.ts 模式），缺省路徑才讀 env。
 */

export type RecoCandidate = {
  questionId: string;
  /** 題幹摘要（列表標題）；展示層自行截斷。 */
  stem: string;
  grade: string | null;
  /** 與最近目標 goal_topics 命中的考點標籤。 */
  matchedTopics: string[];
  /** 命中原因（繁體中文一行；basis='rule' 時同時是快照 reason）。 */
  basis: string;
  /** 掌握維度層級（AD-12 確定性排序），見 masteryTier。 */
  tier: RecoTier;
};

/**
 * 掌握維度層級（spec B3 / AD-12）：未掌握(0) > 未收錄(1) > 已收錄未消滅(2)。
 * 已消滅（mastered）不入候選集（消滅語義：畢業的題不再推薦）。
 */
export type RecoTier = 0 | 1 | 2;

export const TIER_LABELS: Record<RecoTier, string> = {
  0: "未掌握",
  1: "未收錄",
  2: "已收錄未消滅",
};

export type RuleReco =
  | { status: "no-grade" }
  | {
      status: "ok";
      /** 用戶年級（ruleCandidates 已擋掉未設年級），供重排 prompt 注入（B4）。 */
      grade: string;
      /** 最近目標考點（可為空數組），供重排 prompt 注入（B4）。 */
      goalTopics: string[];
      candidates: RecoCandidate[];
    };

/** 首頁推薦區容量：預篩是候選集，首頁只展示前幾張卡。 */
export const RECO_LIMIT = 6;

/** 推薦理由硬上限（B4：≤40 字）；超長截斷，防 LLM 不守指令。 */
export const RECO_REASON_MAX = 40;

/**
 * 掌握維度 → 層級（純函數）：以 question_mastery 記錄存在性區分「練過」與
 * 「沒練過」，以 book 收錄區分「未收錄」：
 * - 練過未消滅 → 0 未掌握（卡在哪練哪，最優先）；
 * - 沒練過且未收錄 → 1 未收錄（新題）；
 * - 沒練過但已收錄 → 2 已收錄未消滅（收了還沒開工）；
 * - 已消滅 → null（不入候選集）。
 */
export function masteryTier(input: {
  hasMasteryRecord: boolean;
  mastered: boolean;
  inBook: boolean;
}): RecoTier | null {
  if (input.mastered) return null;
  if (input.hasMasteryRecord) return 0;
  return input.inBook ? 2 : 1;
}

/** 排序輸入的最小掌握投影（practice.getMastery 行的子集，便於純函數測試）。 */
export type MasteryLike = { questionId: string; mastered: boolean };

/**
 * 確定性規則序（純函數，spec B3）：層級升序，同層以命中考點數降序
 * （epic 04 的占位序降級為同層次序）；sort 穩定，同數保持 bank 原序。
 */
export function orderCandidatesByMastery(
  candidates: RecoCandidate[],
  masteryRows: MasteryLike[],
  inBookIds: ReadonlySet<string>,
): RecoCandidate[] {
  const masteryByQuestion = new Map(
    masteryRows.map((m) => [m.questionId, m.mastered]),
  );
  return candidates
    .map((c) => {
      const mastered = masteryByQuestion.get(c.questionId);
      const tier = masteryTier({
        hasMasteryRecord: mastered !== undefined,
        mastered: mastered ?? false,
        inBook: inBookIds.has(c.questionId),
      });
      return { candidate: c, tier };
    })
    .filter((x): x is { candidate: RecoCandidate; tier: RecoTier } => x.tier !== null)
    .map(({ candidate, tier }) => ({ ...candidate, tier }))
    .sort(
      (a, b) =>
        a.tier !== b.tier
          ? a.tier - b.tier
          : b.matchedTopics.length - a.matchedTopics.length,
    );
}

/** 重排 prompt 的用戶上下文（B4）：年級 + 最近目標考點。 */
export type RerankContext = { grade: string; goalTopics: string[] };

/** LLM 重排輸出 schema（AD-5：結構化輸出；id 合法性在 planSnapshot 自檢）。 */
export const recoRerankSchema = z.object({
  ranked: z
    .array(
      z.object({
        questionId: z.string().min(1),
        reason: z.string().min(1).max(120),
      }),
    )
    .max(RECO_LIMIT * 5),
});

export type RecoRerank = z.infer<typeof recoRerankSchema>;

const RERANK_SYSTEM =
  "你是小學數學練習推薦助手。根據用戶年級、考試考點與每題的掌握狀態，" +
  "把候選題重排成最適合該用戶接下來練習的順序，並為每題給出個性化推薦理由。" +
  "只輸出 JSON，不做任何額外說明。";

/** 純函數：prompt 只取題幹前 120 字（預算控制，語義足夠重排）。 */
function stemPreview(stem: string): string {
  const flat = stem.replace(/\s+/g, " ").trim();
  return flat.length > 120 ? `${flat.slice(0, 120)}…` : flat;
}

/** 純函數：構建重排調用的 system + user prompt（單測鎖提示結構，B4）。 */
export function buildRerankPrompt(
  context: RerankContext,
  candidates: RecoCandidate[],
): { system: string; prompt: string } {
  const lines = candidates.map((c, i) => {
    const tags = [
      ...(c.grade ? [`年級:${c.grade}`] : []),
      ...c.matchedTopics.map((t) => `考點:${t}`),
    ].join("、");
    return [
      `${i + 1}. id=${c.questionId} 掌握狀態=${TIER_LABELS[c.tier]}${tags ? ` 標籤=${tags}` : ""}`,
      `   題幹：${stemPreview(c.stem)}`,
    ].join("\n");
  });
  const prompt = [
    `【用戶】年級：${context.grade}${context.goalTopics.length > 0 ? `；考試考點：${context.goalTopics.join("、")}` : ""}`,
    "【候選題】",
    ...lines,
    "【指令】只能從上面列出的 id 中挑選並排序（可只挑最值得先練的題，不必全排）；",
    `每題給一句推薦理由：繁體中文、不超過 ${RECO_REASON_MAX} 字，說明「為什麼推薦給你」（結合掌握狀態與考點）。`,
    '輸出 JSON：{"ranked":[{"questionId":"...","reason":"..."}]}',
  ].join("\n");
  return { system: RERANK_SYSTEM, prompt };
}

/** 重算選項：測試注入 mock model；缺省用 env 的 AI_TEXT_MODEL（僅服務端）。 */
export type RecoRecomputeOptions = { model?: LanguageModel };

/**
 * LLM 重排單步（AD-5 結構化輸出）。自檢 = planSnapshot 的候選集校驗
 * （重排不產數學內容，無需 generation 的第二步模型復核）。
 * 任何異常（網絡/解析/zod）→ console `[ai]` 日志 + 返回 null（調用方回退
 * 規則序）——LLM 失敗絕不拋出到 UI（B7 / ticket 01 驗收項）。
 */
async function rerankCandidates(
  context: RerankContext,
  candidates: RecoCandidate[],
  options: RecoRecomputeOptions,
): Promise<RecoRerank | null> {
  // model 缺省才讀 env：測試傳 mock model 時零 env 依賴（同 generation.ts）。
  // 取 model 也在 try 內：AI_API_KEY 可不配置（phase 6 起），那時同樣回退規則序。
  try {
    const model = options.model ?? textModel();
    const p = buildRerankPrompt(context, candidates);
    const result = await generateText({
      model,
      system: p.system,
      prompt: p.prompt,
      output: Output.object({ schema: recoRerankSchema }),
    });
    return result.output;
  } catch (e) {
    console.error(
      `[ai] 推薦重排失敗，回退規則序：${e instanceof Error ? e.message : String(e)}`,
    );
    return null;
  }
}

/** 快照行（DB 寫入 DTO 與 AI schema 分離，AD-5/一致性約定）。 */
export type RecoSnapshotRow = {
  questionId: string;
  rank: number;
  reason: string;
  basis: "ai" | "rule";
};

/** B4 硬上限：理由超長截斷。 */
function trimReason(reason: string): string {
  return reason.length > RECO_REASON_MAX
    ? reason.slice(0, RECO_REASON_MAX)
    : reason;
}

/**
 * 重排結果 → 快照行（純函數，B3 編排核）：
 * - rerank = null（LLM 異常/解析失敗）→ 整體回退：規則序、basis='rule'、
 *   reason 用規則命中文案（推薦區永不空）；
 * - AI 成功 → 只收候選集內的 id（未知/重複丟棄，B3 自檢）、缺漏按規則序
 *   補尾（補尾行如實標 'rule'——它們未經 AI 排序）；rank 連續 1..n。
 */
export function planSnapshot(
  candidates: RecoCandidate[],
  rerank: RecoRerank | null,
): RecoSnapshotRow[] {
  if (!rerank) {
    return candidates.map((c, i) => ({
      questionId: c.questionId,
      rank: i + 1,
      reason: c.basis,
      basis: "rule",
    }));
  }

  const byId = new Map(candidates.map((c) => [c.questionId, c]));
  const ranked = new Set<string>();
  const rows: RecoSnapshotRow[] = [];

  for (const r of rerank.ranked) {
    if (ranked.has(r.questionId)) continue; // 重複 id 丟棄
    if (!byId.has(r.questionId)) continue; // 未知 id 丟棄（B3 自檢）
    ranked.add(r.questionId);
    rows.push({
      questionId: r.questionId,
      rank: rows.length + 1,
      reason: trimReason(r.reason),
      basis: "ai",
    });
  }
  // 缺漏補規則序（B3）。
  for (const c of candidates) {
    if (ranked.has(c.questionId)) continue;
    ranked.add(c.questionId);
    rows.push({
      questionId: c.questionId,
      rank: rows.length + 1,
      reason: c.basis,
      basis: "rule",
    });
  }
  return rows;
}

/**
 * 重排編排（mock provider 可測，B8）：LLM 成功 → ai 快照行；LLM 失敗 →
 * rule 快照行；未知 id 丟棄。db 讀寫不在此函數內（recomputeRecommendations
 * 負責取候選與落庫），單測因此零 db 依賴。
 */
export async function rerankOrFallback(
  context: RerankContext,
  candidates: RecoCandidate[],
  options: RecoRecomputeOptions = {},
): Promise<RecoSnapshotRow[]> {
  const rerank = await rerankCandidates(context, candidates, options);
  return planSnapshot(candidates, rerank);
}

/** 埋點事件種類（B6）。 */
export type RecoEventKind = "impression" | "click";
