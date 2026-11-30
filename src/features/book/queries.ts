import { and, desc, eq, inArray } from "drizzle-orm";

import { db } from "@/db";
import { getQuestionForUser, type BankTagSummary } from "@/features/bank";
import { getMastery, getRecentLights, type Light } from "@/features/practice";
import { getLightsWindow } from "@/features/settings";

import { DEFAULT_BOOK_NAME } from "./constants";
import { bookItems, books } from "./schema";

/**
 * book 查詢層（AD-3 / AD-11）：全部函數以會話 userId 為必要入參，
 * 條目讀一律經 join books 落 userId 謂詞（不存在跨用戶讀）。
 * 題目內容與標籤只經 bank 導出面讀（AD-3：不直連他人表）；紅綠燈與掌握
 * 只經 practice 導出面消費（AD-8 / spec B5：book 不自行推導）。
 */

export type BookRecord = typeof books.$inferSelect;

/** 學習本列表項（FR-13/14 / ticket 01）：列表卡所需的最小組裝面。 */
export type BookQuestionListItem = {
  questionId: string;
  addedAt: Date;
  title: string;
  tags: BankTagSummary[];
  /** 紅綠燈窗口（新→舊），practice.getRecentLights 唯一推導（spec B5）。 */
  lights: Light[];
  streak: number;
  mastered: boolean;
  /** 題目已下架／不可見時 false（條目保留，內容以佔位文案呈現）。 */
  available: boolean;
};

/** 單本學習本（userId 謂詞內讀；不屬於該用戶的 bookId 返回 null）。 */
export async function getBook(
  userId: string,
  bookId: string,
): Promise<BookRecord | null> {
  if (!userId || !bookId) return null;

  const [row] = await db
    .select()
    .from(books)
    .where(and(eq(books.id, bookId), eq(books.userId, userId)))
    .limit(1);
  return row ?? null;
}

/** 用戶的默認本（spec B2：按名稱查找；不存在返回 null，不寫入）。 */
export async function getDefaultBook(
  userId: string,
): Promise<BookRecord | null> {
  if (!userId) return null;
  const [row] = await db
    .select()
    .from(books)
    .where(and(eq(books.userId, userId), eq(books.name, DEFAULT_BOOK_NAME)))
    .limit(1);
  return row ?? null;
}

/** 學習本清單（FR-10 多本；v1 UI 以默認本為主入口，清單作佔位擴展點）。 */
export async function listBooks(userId: string): Promise<BookRecord[]> {
  if (!userId) return [];
  return db
    .select()
    .from(books)
    .where(eq(books.userId, userId))
    .orderBy(desc(books.createdAt));
}

/**
 * 這些題是否已在該用戶的任一學習本（FR-36 徽章 / spec B8/B9）：
 * 任一本命中即 in（一題可入多本；「已在學習本」語義不綁單本）。
 * 返回命中的 questionId 集合，路由層組合進列表 props（AD-11）。
 */
export async function isInBook(
  userId: string,
  questionIds: string[],
): Promise<Set<string>> {
  const hit = new Set<string>();
  if (!userId || questionIds.length === 0) return hit;

  const rows = await db
    .select({ questionId: bookItems.questionId })
    .from(bookItems)
    .innerJoin(books, eq(bookItems.bookId, books.id))
    .where(
      and(
        eq(books.userId, userId),
        inArray(bookItems.questionId, questionIds),
      ),
    );

  for (const row of rows) hit.add(row.questionId);
  return hit;
}

/**
 * 學習本列表組裝（ticket 01）：條目（本 feature）× 題目標題標籤（bank）×
 * 紅綠燈/掌握（practice 唯一推導，spec B5；窗口來自 settings）。
 * 題目讀經 bank.getQuestionForUser（公開或本人；一題一次）——v1 單本規模
 * 為數十行，逐題取數可接受；出現規模壓力時在 bank 增設批量「公開或本人」讀。
 */
export async function getBookQuestions(
  userId: string,
  bookId: string,
): Promise<BookQuestionListItem[]> {
  if (!userId || !bookId) return [];

  // userId 謂詞落在 join books 上：非本人 bookId 讀不到任何條目。
  const items = await db
    .select({
      questionId: bookItems.questionId,
      addedAt: bookItems.addedAt,
    })
    .from(bookItems)
    .innerJoin(books, eq(bookItems.bookId, books.id))
    .where(and(eq(bookItems.bookId, bookId), eq(books.userId, userId)))
    .orderBy(desc(bookItems.addedAt));

  if (items.length === 0) return [];

  const questionIds = items.map((i) => i.questionId);

  const lightsWindow = await getLightsWindow(userId);
  const [masteryRows, lightsByQuestion] = await Promise.all([
    getMastery(userId, questionIds),
    getRecentLights(userId, questionIds, lightsWindow),
  ]);
  const masteryByQuestion = new Map(
    masteryRows.map((m) => [m.questionId, m]),
  );

  const list: BookQuestionListItem[] = [];
  for (const item of items) {
    // 逐題經 bank 唯一讀口（公開或本人，removed 不可見）。
    const question = await getQuestionForUser(userId, item.questionId);
    const mastery = masteryByQuestion.get(item.questionId) ?? null;

    list.push({
      questionId: item.questionId,
      addedAt: item.addedAt,
      title: question?.title ?? "（題目暫不可用）",
      tags: question?.tags ?? [],
      lights: lightsByQuestion[item.questionId] ?? [],
      streak: mastery?.streak ?? 0,
      mastered: mastery?.mastered ?? false,
      available: question !== null,
    });
  }
  return list;
}
