import { index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

import { books } from "@/features/book/schema";

/**
 * agent schema（epic-06 spec B1 / FR-16）：每 (user, book) 一條會話線。
 * user_id 不設跨 feature FK（同 books / attempts 取捨：Better Auth 核心表由
 * CLI 生成，userId 一律來自 session，完整性由應用層保證）；book_id 對 books
 * 為 RESTRICT（spec B1）——學習本刪除路徑不得靜默吞掉會話史（書寫史是
 * 用戶資產，v1 無刪本入口，DB 層兜底）。
 */
export const agentMessages = pgTable(
  "agent_messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    bookId: uuid("book_id")
      .notNull()
      .references(() => books.id, { onDelete: "restrict" }),
    role: text("role", { enum: ["user", "assistant"] }).notNull(),
    /** 消息正文（Markdown 源，AD-7；展示只經 QuestionMarkdown）。 */
    contentMd: text("content_md").notNull(),
    /** 隨消息附帶的 R2 對象鍵（AD-6 唯一存儲接縫；讀經 storage.publicUrl）。 */
    imageKeys: text("image_keys").array().notNull().default([]),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("agent_messages_user_book_time_idx").on(t.userId, t.bookId, t.createdAt),
  ],
);
