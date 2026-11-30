import { and, eq } from "drizzle-orm";

import { db, type DbExecutor } from "@/db";

import { DEFAULT_BOOK_NAME } from "./constants";
import { bookItems, books } from "./schema";

/**
 * book 領域寫入器（AD-3 / AD-9 / AD-11）：非 "use server" 純服務端讀寫核。
 * - getOrCreateDefaultBook 以顯式 userId 為入參（AD-11 謂詞紀律），
 *   RSC 首屏渲染與 transitions 事務均可安全調用；
 * - book_items 的收錄與移出均返回真實變更集，供 transitions 精準決策重算與埋點。
 */
export async function getOrCreateDefaultBook(
  userId: string,
  executor: DbExecutor = db,
): Promise<{ id: string; name: string }> {
  const [existing] = await executor
    .select({ id: books.id, name: books.name })
    .from(books)
    .where(and(eq(books.userId, userId), eq(books.name, DEFAULT_BOOK_NAME)))
    .limit(1);
  if (existing) return existing;

  const [row] = await executor
    .insert(books)
    .values({ userId, name: DEFAULT_BOOK_NAME })
    .returning({ id: books.id, name: books.name });
  return row;
}

export async function resolveBookInTx(
  tx: DbExecutor,
  userId: string,
  bookId: string | undefined,
  createDefaultIfMissing: boolean,
): Promise<{ id: string } | null> {
  if (bookId) {
    const [row] = await tx
      .select({ id: books.id })
      .from(books)
      .where(and(eq(books.id, bookId), eq(books.userId, userId)))
      .limit(1);
    return row ?? null;
  }

  if (createDefaultIfMissing) {
    const created = await getOrCreateDefaultBook(userId, tx);
    return { id: created.id };
  }

  const [existing] = await tx
    .select({ id: books.id })
    .from(books)
    .where(and(eq(books.userId, userId), eq(books.name, DEFAULT_BOOK_NAME)))
    .limit(1);
  return existing ?? null;
}

export async function insertBookItemsInTx(
  tx: DbExecutor,
  bookId: string,
  questionIds: string[],
): Promise<string[]> {
  if (questionIds.length === 0) return [];
  const inserted = await tx
    .insert(bookItems)
    .values(questionIds.map((questionId) => ({ bookId, questionId })))
    .onConflictDoNothing()
    .returning({ questionId: bookItems.questionId });
  return inserted.map((r) => r.questionId);
}

export async function deleteBookItemInTx(
  tx: DbExecutor,
  bookId: string,
  questionId: string,
): Promise<boolean> {
  const deleted = await tx
    .delete(bookItems)
    .where(
      and(eq(bookItems.bookId, bookId), eq(bookItems.questionId, questionId)),
    )
    .returning({ questionId: bookItems.questionId });
  return deleted.length > 0;
}
