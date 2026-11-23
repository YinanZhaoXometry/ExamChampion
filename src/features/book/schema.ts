import {
  index,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { questions } from "@/features/bank/schema";

/**
 * book schema（spec B1 / AD-9）：引用式學習本——book_items 只存引用行，
 * **不复制題目內容**；同一題可入多本（一題多本 FR-10），移出（FR-15）只刪
 * book_items 行，questions/attempts 不動（AD-8 append-only 軌跡保留）。
 * userId 不設跨 feature FK（同 exam_goals / user_settings 取捨：Better Auth
 * 核心表由 CLI 生成，userId 一律來自 session，完整性由應用層保證）。
 */

/** 學習本（FR-10）：每用戶多本；v1 只以默認本「我的學習本」入口（spec B2）。 */
export const books = pgTable(
  "books",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    name: text("name").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("books_user_idx").on(t.userId)],
);

/**
 * 學習本條目（spec B1）：unique(book_id, question_id) 一本內一題一次；
 * question_id RESTRICT（AD-9：禁止 CASCADE 吞掉 append-only 軌跡）。
 * 所屬 book 刪除時條目隨之刪除（引用行屬於本，題目本身不受影響）。
 */
export const bookItems = pgTable(
  "book_items",
  {
    bookId: uuid("book_id")
      .notNull()
      .references(() => books.id, { onDelete: "cascade" }),
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "restrict" }),
    addedAt: timestamp("added_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("book_items_book_question_unique").on(t.bookId, t.questionId),
    index("book_items_question_idx").on(t.questionId),
  ],
);
