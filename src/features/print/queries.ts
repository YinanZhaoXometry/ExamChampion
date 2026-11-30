import { and, asc, count, desc, eq, inArray, sql } from "drizzle-orm";

import { db } from "@/db";
import { getQuestionForUser, type BankTagSummary } from "@/features/bank";
import { getMastery, getRecentLights, type Light } from "@/features/practice";
import { getLightsWindow } from "@/features/settings";

import { printSessionItems, printSessions } from "./schema";

/**
 * print 查詢層（AD-3 / AD-11）：全部函數以會話 userId 為必要入參。
 * 會話讀一律落 print_sessions.userId 謂詞（不存在跨用戶讀）；題目內容只經
 * bank 導出面讀（公開或本人）；紅綠燈與掌握只經 practice 導出面消費
 * （AD-8：print 不自行按 attempts 推導），窗口來自 settings。
 */

export type PrintSessionStatus = "in_progress" | "done";

/** 會話列表項（spec B6 會話卡）：標題/日期/題數/已批改聚合/狀態。 */
export type PrintSessionListItem = {
  id: string;
  title: string;
  sessionDate: string;
  status: PrintSessionStatus;
  createdAt: Date;
  total: number;
  graded: number;
};

/** 會話列表（FR-31）：新→舊；題數與已批改數一次聚合查詢組裝。 */
export async function listSessions(
  userId: string,
): Promise<PrintSessionListItem[]> {
  if (!userId) return [];

  const sessions = await db
    .select()
    .from(printSessions)
    .where(eq(printSessions.userId, userId))
    .orderBy(desc(printSessions.createdAt));
  if (sessions.length === 0) return [];

  const counts = await db
    .select({
      sessionId: printSessionItems.sessionId,
      total: count(),
      graded: sqlNumberGraded(),
    })
    .from(printSessionItems)
    .where(
      inArray(
        printSessionItems.sessionId,
        sessions.map((s) => s.id),
      ),
    )
    .groupBy(printSessionItems.sessionId);
  const countsBySession = new Map(counts.map((c) => [c.sessionId, c]));

  return sessions.map((s) => ({
    id: s.id,
    title: s.title,
    sessionDate: s.sessionDate,
    status: s.status,
    createdAt: s.createdAt,
    total: countsBySession.get(s.id)?.total ?? 0,
    graded: countsBySession.get(s.id)?.graded ?? 0,
  }));
}

/** 已批改計數（result 非空行數）。 */
function sqlNumberGraded() {
  return sql<number>`count(${printSessionItems.result})`.mapWith(Number);
}

/** 詳情單題項（FR-31 / ticket 02 題目卡）：題目全量 + 批改登記 + 掌握/紅綠燈。 */
export type PrintSessionDetailItem = {
  questionId: string;
  ordinal: number;
  result: "G" | "R" | null;
  gradedAt: Date | null;
  title: string;
  bodyMd: string;
  answerMd: string;
  analysisMd: string | null;
  tags: BankTagSummary[];
  /** 題目已下架／不可見（條目保留，內容以佔位文案呈現，同 book 口徑）。 */
  available: boolean;
  streak: number;
  mastered: boolean;
  /** 紅綠燈窗口（新→舊），practice.getRecentLights 唯一推導。 */
  lights: Light[];
};

export type PrintSessionDetail = {
  id: string;
  title: string;
  sessionDate: string;
  status: PrintSessionStatus;
  createdAt: Date;
  total: number;
  graded: number;
  /** 派生完成態（spec B4 / F15）：全部題已批改即視為完成，與 status 並讀。 */
  derivedDone: boolean;
  items: PrintSessionDetailItem[];
};

/**
 * 會話詳情（ticket 01）：session（userId 謂詞）+ items（ordinal 序）+
 * 題目全量（bank.getQuestionForUser 逐題，公開或本人）+ 掌握/紅綠燈
 * （practice 唯一推導，窗口取自 settings）。會話不存在/非本人 → null。
 */
export async function getSessionDetail(
  userId: string,
  sessionId: string,
): Promise<PrintSessionDetail | null> {
  if (!userId || !sessionId) return null;

  const [session] = await db
    .select()
    .from(printSessions)
    .where(
      and(eq(printSessions.id, sessionId), eq(printSessions.userId, userId)),
    )
    .limit(1);
  if (!session) return null;

  const items = await db
    .select({
      questionId: printSessionItems.questionId,
      ordinal: printSessionItems.ordinal,
      result: printSessionItems.result,
      gradedAt: printSessionItems.gradedAt,
    })
    .from(printSessionItems)
    .where(eq(printSessionItems.sessionId, sessionId))
    .orderBy(asc(printSessionItems.ordinal));

  const questionIds = items.map((i) => i.questionId);
  const lightsWindow = await getLightsWindow(userId);
  const [masteryRows, lightsByQuestion] = await Promise.all([
    getMastery(userId, questionIds),
    getRecentLights(userId, questionIds, lightsWindow),
  ]);
  const masteryByQuestion = new Map(
    masteryRows.map((m) => [m.questionId, m]),
  );

  // 逐題經 bank 唯一讀口（公開或本人；removed 不可見）——v1 單會話為數十行。
  const detailItems: PrintSessionDetailItem[] = [];
  for (const item of items) {
    const question = await getQuestionForUser(userId, item.questionId);
    const mastery = masteryByQuestion.get(item.questionId) ?? null;
    detailItems.push({
      questionId: item.questionId,
      ordinal: item.ordinal,
      result: item.result,
      gradedAt: item.gradedAt,
      title: question?.title ?? "（題目暫不可用）",
      bodyMd: question?.bodyMd ?? "題目暫不可用（可能已下架）。",
      answerMd: question?.answerMd ?? "",
      analysisMd: question?.analysisMd ?? null,
      tags: question?.tags ?? [],
      available: question !== null,
      streak: mastery?.streak ?? 0,
      mastered: mastery?.mastered ?? false,
      lights: lightsByQuestion[item.questionId] ?? [],
    });
  }

  const total = detailItems.length;
  const graded = detailItems.filter((i) => i.result !== null).length;

  return {
    id: session.id,
    title: session.title,
    sessionDate: session.sessionDate,
    status: session.status,
    createdAt: session.createdAt,
    total,
    graded,
    derivedDone: total > 0 && graded === total,
    items: detailItems,
  };
}
