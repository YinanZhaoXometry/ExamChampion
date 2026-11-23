import { and, asc, desc, eq, inArray } from "drizzle-orm";

import { getQuestionForUser } from "@/features/bank";
import { db } from "@/db";

import { type VariantStrategy } from "./generation";
import { type MasteryResult } from "./mastery";
import { attempts, questionMastery, questionVariants } from "./schema";

/**
 * practice 查詢層（AD-3 / AD-11）：全部函數以會話 userId 為必要入參並過濾。
 * getRecentLights 是紅綠燈窗口的**唯一推導出口**（spec B5 / AD-8）：
 * book / bank / print 只消費，不得自行按 attempts 推導窗口。
 */

export type QuestionMasteryRecord = typeof questionMastery.$inferSelect;

/** 紅綠燈窗口單格：'G'=對 / 'R'=錯，按時間**新→舊**排列（index 0 最新）。 */
export type Light = MasteryResult;

/** 批量取掌握狀態（無記錄的題目不出現在結果中 = 從未作答）。 */
export async function getMastery(
  userId: string,
  questionIds: string[],
): Promise<QuestionMasteryRecord[]> {
  if (!userId || questionIds.length === 0) return [];

  return db
    .select()
    .from(questionMastery)
    .where(
      and(
        eq(questionMastery.userId, userId),
        inArray(questionMastery.questionId, questionIds),
      ),
    );
}

export type RecentLights = Record<string, Light[]>;

/**
 * 紅綠燈窗口唯一推導函數（FR-13 / spec B5）：每題取最近 window 次作答的
 * G/R 序列（新→舊）。window 由 settings.getLightsWindow 提供（消費方取好
 * 傳入；本函數不自讀 settings，保持 feature 單向依賴）。
 * v1 規模（單賬號家庭，單題 attempts 量級為數十）先取全量分組後切片；
 * 出現規模壓力時改窗口函數下推 SQL。
 */
export async function getRecentLights(
  userId: string,
  questionIds: string[],
  window: number,
): Promise<RecentLights> {
  const lights: RecentLights = {};
  if (!userId || questionIds.length === 0 || window <= 0) return lights;

  const rows = await db
    .select({
      questionId: attempts.questionId,
      result: attempts.result,
    })
    .from(attempts)
    .where(
      and(
        eq(attempts.userId, userId),
        inArray(attempts.questionId, questionIds),
      ),
    )
    .orderBy(desc(attempts.createdAt));

  for (const row of rows) {
    const list = lights[row.questionId];
    if (list) {
      if (list.length < window) list.push(row.result);
    } else {
      lights[row.questionId] = [row.result];
    }
  }
  return lights;
}

export type QuestionVariantRecord = typeof questionVariants.$inferSelect;

/**
 * 母題變式池（spec B10 / AD-9）：變式表無用戶列（題目級共享池），但讀取
 * 仍以 userId 為入參並先經 bank.getQuestionForUser 做可見性門禁——
 * 無權/不存在的母題一律返回空池，不洩露他人 private 題的變式內容。
 */
export async function listVariantsForQuestion(
  userId: string,
  questionId: string,
  strategy?: VariantStrategy,
): Promise<QuestionVariantRecord[]> {
  if (!userId || !questionId) return [];

  const question = await getQuestionForUser(userId, questionId);
  if (!question) return [];

  return db
    .select()
    .from(questionVariants)
    .where(
      and(
        eq(questionVariants.questionId, questionId),
        strategy ? eq(questionVariants.strategy, strategy) : undefined,
      ),
    )
    .orderBy(asc(questionVariants.createdAt));
}
