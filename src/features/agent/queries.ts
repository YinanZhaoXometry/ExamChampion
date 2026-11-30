import { and, desc, eq } from "drizzle-orm";

import { db } from "@/db";
import { books } from "@/features/book/schema";

import { agentMessages } from "./schema";

/**
 * agent 查詢層（AD-11）：全部函數以會話 userId 為必要入參——bookId 只在其
 * 屬於該用戶時讀得到消息（join books 落 userId 謂詞，不存在跨用戶讀）。
 */

export type AgentMessageRecord = typeof agentMessages.$inferSelect;

/**
 * 會話線讀取（spec B1 / FR-16）：最近 limit 條，返回按時間**舊→新**排序
 * （聊天窗按序渲染）；非本人 bookId 返回空線（與 book 查詢同口徑：不存在
 * 即空，不區分 403/404）。
 */
export async function getThread(
  userId: string,
  bookId: string,
  limit = 50,
): Promise<AgentMessageRecord[]> {
  if (!userId || !bookId) return [];

  const rows = await db
    .select({
      id: agentMessages.id,
      userId: agentMessages.userId,
      bookId: agentMessages.bookId,
      role: agentMessages.role,
      contentMd: agentMessages.contentMd,
      imageKeys: agentMessages.imageKeys,
      createdAt: agentMessages.createdAt,
    })
    .from(agentMessages)
    .innerJoin(books, eq(agentMessages.bookId, books.id))
    .where(and(eq(agentMessages.bookId, bookId), eq(books.userId, userId)))
    .orderBy(desc(agentMessages.createdAt))
    .limit(limit);

  // desc+limit 取「最近 N 條」，再反轉成舊→新的聊天序。
  return rows.reverse();
}
