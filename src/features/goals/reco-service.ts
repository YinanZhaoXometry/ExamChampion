import { eq } from "drizzle-orm";

import { db } from "@/db";
import { listBankQuestions, getQuestionsByIds } from "@/features/bank";
import { isInBook } from "@/features/book";
import { getMastery } from "@/features/practice";
import { getUserSettings } from "@/features/settings";

import { revalidateKeys } from "./keys";
import { getRecentGoal } from "./queries";
import {
  RECO_LIMIT,
  orderCandidatesByMastery,
  rerankOrFallback,
  type RecoCandidate,
  type RecoEventKind,
  type RecoRecomputeOptions,
  type RuleReco,
} from "./reco";
import { recommendations, recoEvents } from "./schema";

/**
 * 推薦的 db 依賴殼（AD-12 / spec B1..B7）：規則候選取數（年級 + 目標考點 +
 * 掌握維度）→ 委託 reco.ts 的重排編排（LLM 可回退）→ 快照整體替換 + 埋點
 * 落庫。純核與 db 殼分離同 practice（mastery.ts / queries.ts）拆分紀律，
 * 單測零 db 依賴。跨 feature 只依賴導出面（AD-11 單向）：bank / book /
 * practice / settings 的 index.ts；無任何 feature 反向 import goals，
 * 觸發組合（attempt 後 / 目標保存後 / 首頁 after()）在路由層（B2）。
 */

export async function ruleCandidates(userId: string): Promise<RuleReco> {
  // B6：未設年級不推薦——返回 no-grade 狀態，路由層渲染引導而非空推薦。
  const settings = await getUserSettings(userId);
  if (!settings.grade) return { status: "no-grade" };

  // FR-7/FR-9：考點標籤可選——無目標或目標未勾考點時僅按年級預篩。
  const recent = await getRecentGoal(userId);
  const goalTopics = recent?.goalTopics ?? [];

  const questions = await listBankQuestions(userId);

  const candidates: RecoCandidate[] = [];
  for (const q of questions) {
    // bank 真實契約（Lane A）：年級/考點是 tags 裡的 kind 標籤，非題目欄位。
    const gradeTag = q.tags.find((t) => t.kind === "grade");
    const gradeHit = gradeTag?.name === settings.grade;
    const matchedTopics = goalTopics.filter((t) =>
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
      tier: 1, // 先填佔位，orderCandidatesByMastery 統一覆寫。
    });
  }

  // 掌握維度（practice 導出面）+ 收錄狀態（book 導出面），AD-11 單向、
  // 無反向 import、無直連 practice/book 表（ticket 01 驗收項）。
  const ids = candidates.map((c) => c.questionId);
  const [masteryRows, inBookIds] = await Promise.all([
    getMastery(userId, ids),
    isInBook(userId, ids),
  ]);

  const ordered = orderCandidatesByMastery(candidates, masteryRows, inBookIds);

  return {
    status: "ok",
    grade: settings.grade,
    goalTopics,
    candidates: ordered.slice(0, RECO_LIMIT),
  };
}

/**
 * 重算推薦快照（B2/B3）：規則候選 → LLM 重排（可回退）→ 快照整體替換。
 * 由觸發點在路由層調用（attempt 後 / 目標保存後 / 首頁 after()），絕不在
 * 首頁渲染路徑同步等待（AD-12）。冪等：任意時刻重算結果只依賴當前數據。
 */
export async function recomputeRecommendations(
  userId: string,
  options: RecoRecomputeOptions = {},
): Promise<void> {
  const rule = await ruleCandidates(userId);

  // 未設年級不推薦（同 B6 口徑）：清空舊快照，避免渲染層讀到陳年推薦。
  if (rule.status === "no-grade") {
    await db.delete(recommendations).where(eq(recommendations.userId, userId));
    return;
  }

  // B4：題幹注入真實 Markdown（列表項只有標題，detail 補齊；取不到退標題）。
  const details = await getQuestionsByIds(
    userId,
    rule.candidates.map((c) => c.questionId),
  );
  const bodyByQuestion = new Map(details.map((d) => [d.id, d.bodyMd]));
  const promptCandidates = rule.candidates.map((c) => ({
    ...c,
    stem: bodyByQuestion.get(c.questionId) ?? c.stem,
  }));

  const rows = await rerankOrFallback(
    { grade: rule.grade, goalTopics: rule.goalTopics },
    promptCandidates,
    options,
  );

  // 快照整體替換（物化語義）；同一事務防半新半舊。
  await db.transaction(async (tx) => {
    await tx.delete(recommendations).where(eq(recommendations.userId, userId));
    if (rows.length > 0) {
      await tx.insert(recommendations).values(
        rows.map((r) => ({
          userId,
          questionId: r.questionId,
          rank: r.rank,
          reason: r.reason,
          basis: r.basis,
        })),
      );
    }
  });
}

/**
 * 埋點落庫（B5/B6）：v1 只寫無讀面板（M3/C2 評估基線）。append-only、冪等
 * 不要求（每次渲染一條 impression 是誠實計數）；去重按 id 集合防同批重複行。
 */
export async function appendRecoEvents(
  userId: string,
  questionIds: string[],
  event: RecoEventKind,
): Promise<void> {
  const ids = Array.from(new Set(questionIds)).filter((id) => id.length > 0);
  if (!userId || ids.length === 0) return;
  await db
    .insert(recoEvents)
    .values(ids.map((questionId) => ({ userId, questionId, event })));
}

/**
 * 觸發點（B2）重算後需失效的路徑常量：消費方 import 常量而非手寫字符串
 * （AD-11）；與 goals/keys.ts 的 revalidateKeys 同源。
 */
export const recomputeKeys = { home: revalidateKeys.home } as const;
