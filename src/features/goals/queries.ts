import { and, asc, eq } from "drizzle-orm";

import { db } from "@/db";

import { examGoals, recommendations } from "./schema";

/**
 * goals 查詢（AD-3 / AD-11）：全部以 userId 為入參並過濾（NFR-4）。
 * 日期為 'YYYY-MM-DD' 字符串（B4 日期語義），字典序即時間序。
 */

export type ExamGoal = {
  id: string;
  name: string;
  date: string;
  goalTopics: string[];
  isRecent: boolean;
};

/** 今日（服務端 UTC 日期字符串）；僅用於「最近的未來目標」挑選，倒計時仍在客戶端算（B4）。 */
function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function listGoals(userId: string): Promise<ExamGoal[]> {
  const rows = await db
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

/**
 * 「最近目標」（FR-7 首頁 hero）：
 * 1) 用戶 pin 的 is_recent 行（至多一條，由動作維護）；
 * 2) 否則最近的未來目標（date >= 今天）；
 * 3) 否則日期最晚的過去目標（全部過期時取最接近的）。
 */
export async function getRecentGoal(userId: string): Promise<ExamGoal | null> {
  const goals = await listGoals(userId);
  if (goals.length === 0) return null;

  const pinned = goals.find((g) => g.isRecent);
  if (pinned) return pinned;

  const today = todayStr();
  return goals.find((g) => g.date >= today) ?? goals[goals.length - 1];
}

/** setRecent / deleteGoal 內部的 pin 維護：清空該用戶全部 is_recent。 */
export async function clearRecentFlag(userId: string): Promise<void> {
  await db
    .update(examGoals)
    .set({ isRecent: false, updatedAt: new Date() })
    .where(and(eq(examGoals.userId, userId), eq(examGoals.isRecent, true)));
}

/**
 * 推薦快照讀（spec B1 / B5 / AD-12）：首頁只讀本表渲染（rank 序），LLM
 * 不在渲染路徑。空數組 = 快照缺失（由調用方 after() 觸發重算或回退規則序）。
 */
export type RecommendationRow = {
  questionId: string;
  rank: number;
  reason: string;
  basis: "ai" | "rule";
  generatedAt: Date;
};

export async function getRecommendations(
  userId: string,
): Promise<RecommendationRow[]> {
  if (!userId) return [];

  return db
    .select({
      questionId: recommendations.questionId,
      rank: recommendations.rank,
      reason: recommendations.reason,
      basis: recommendations.basis,
      generatedAt: recommendations.generatedAt,
    })
    .from(recommendations)
    .where(eq(recommendations.userId, userId))
    .orderBy(asc(recommendations.rank));
}
