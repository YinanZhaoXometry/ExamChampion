import { db } from "@/db";

import { agentMessages } from "./schema";

/**
 * agent_messages 寫入助手（epic-06 spec B1/B4）：agent feature 內部的唯一
 * 落消息路徑——聊天 Route Handler（AD-1 流式例外內的持久化步驟）與確認
 * Action（卡片交互留痕）都經本函數插入，不允許各自手寫 insert。
 * userId/bookId 由調用方先行校驗（會話 + book 歸屬），本函數不做二次查詢。
 */

export type NewAgentMessage = {
  role: "user" | "assistant";
  contentMd: string;
  imageKeys?: string[];
};

export async function appendThreadMessages(
  userId: string,
  bookId: string,
  messages: NewAgentMessage[],
): Promise<void> {
  if (messages.length === 0 || !userId || !bookId) return;
  await db.insert(agentMessages).values(
    messages.map((m) => ({
      userId,
      bookId,
      role: m.role,
      contentMd: m.contentMd,
      imageKeys: m.imageKeys ?? [],
    })),
  );
}
