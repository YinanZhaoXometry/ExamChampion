import { listBankQuestions } from "@/features/bank";
import { getUserSettings } from "@/features/settings";

import { getRecentGoal } from "./queries";

/**
 * 規則預篩（ticket 03 / spec B5 / AD-12 前半）：
 * 候選集 = 年級 + 最近目標 goal_topics（若有）對 bank 題目的確定性過濾。
 * 只依賴跨 feature 導出面（bank index.ts / settings index.ts，AD-11 單向），
 * **不調用 LLM**——LLM 重排與快照歸 epic 05（AD-12）。
 *
 * 排序（ticket 03）：未收錄 > 其餘。學習本（book）與掌握狀態（practice）兩個
 * feature 尚未落地，當前「未收錄」對所有題目恆真、排序退化为原序；在此之上
 * 以「命中考點數降序」作為確定性規則序（仍純規則，非 LLM）。
 * epic 05 接入 mastery 維度（AD-8）後在此替換為 未掌握 > 未收錄 > 已收錄未消滅。
 */

export type RecoCandidate = {
  questionId: string;
  /** 題幹原文（Markdown 源）；展示層自行截斷。 */
  stem: string;
  grade: string | null;
  /** 與最近目標 goal_topics 命中的考點標籤。 */
  matchedTopics: string[];
  /** 命中原因（繁體中文一行，FR-9 的規則版 basis；AI 理由歸 epic 05）。 */
  basis: string;
};

export type RuleReco =
  | { status: "no-grade" }
  | { status: "ok"; candidates: RecoCandidate[] };

/** 首頁推薦區容量：預篩是候選集，首頁只展示前幾張卡。 */
export const RECO_LIMIT = 6;

export async function ruleCandidates(userId: string): Promise<RuleReco> {
  // B6：未設年級不推薦——返回 no-grade 狀態，路由層渲染引導而非空推薦。
  const settings = await getUserSettings(userId);
  if (!settings.grade) return { status: "no-grade" };

  // FR-7/FR-9：考點標籤可選——無目標或目標未勾考點時僅按年級預篩。
  const recent = await getRecentGoal(userId);
  const topics = recent?.goalTopics ?? [];

  const questions = await listBankQuestions(userId);

  const candidates: RecoCandidate[] = [];
  for (const q of questions) {
    // bank 真實契約（Lane A）：年級/考點是 tags 裡的 kind 標籤，非題目欄位。
    const gradeTag = q.tags.find((t) => t.kind === "grade");
    const gradeHit = gradeTag?.name === settings.grade;
    const matchedTopics = topics.filter((t) =>
      q.tags.some((tag) => tag.kind === "topic" && tag.name === t),
    );
    if (!gradeHit && matchedTopics.length === 0) continue;

    const basisParts: string[] = [];
    if (gradeHit) basisParts.push(`年級 ${settings.grade} 相符`);
    if (matchedTopics.length > 0) basisParts.push(`命中考點：${matchedTopics.join("、")}`);

    candidates.push({
      questionId: q.id,
      stem: q.title,
      grade: gradeTag?.name ?? null,
      matchedTopics,
      basis: basisParts.join("；"),
    });
  }

  // 確定性規則序：命中考點數降序（穩定——同數保持 bank 原序）。
  candidates.sort((a, b) => b.matchedTopics.length - a.matchedTopics.length);

  return { status: "ok", candidates: candidates.slice(0, RECO_LIMIT) };
}
