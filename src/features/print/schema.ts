import {
  date,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { questions } from "@/features/bank/schema";

/**
 * print schema（epic 07 spec B1 / FR-29..32）：紙本練習會話與逐題批改狀態。
 * userId 不設跨 feature FK（同 books / attempts 取捨：Better Auth 核心表由
 * CLI 生成，userId 一律來自 session，完整性由應用層保證）；對 questions 的
 * 外鍵一律 RESTRICT（AD-9：禁止 CASCADE 吞掉 append-only 軌跡）。
 * 批改結果的**唯一判分路徑**在 practice.recordAttempt（AD-8）——本表只存
 * 會話視角的批改登記（result/graded_at），不承擔掌握度計算。
 */

/**
 * print_sessions（spec B1 / FR-29）：一次紙本練習 = 一批題的訂正單。
 * status 僅是登記值（'in_progress' | 'done'）；「完成」語義是派生態
 * （全部 items 已批改，spec B4——對抗評審 F15），markResult 在最後一題
 * 批改時同步置 done，finishSession 允許手動提前完成。
 * session_date 為創建當天（亞洲/台北日曆日，date 字符串 YYYY-MM-DD）。
 */
export const printSessions = pgTable(
  "print_sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    title: text("title").notNull(),
    sessionDate: date("session_date", { mode: "string" }).notNull(),
    status: text("status", { enum: ["in_progress", "done"] })
      .notNull()
      .default("in_progress"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("print_sessions_user_created_idx").on(t.userId, t.createdAt)],
);

/**
 * print_session_items（spec B1 / FR-30/32）：會話內的逐題行，ordinal 為
 * 打印/合訂順序（1 起始，unique(session_id, ordinal)）；result 批改登記
 * （null=未批改），改判 = 覆寫 result + 追加一條 attempt（AD-8：軌跡
 * append-only，糾錯恆為新增）。session_id/question_id 均 RESTRICT
 * （spec B1；會話與題目行在 v1 不刪除）。
 */
export const printSessionItems = pgTable(
  "print_session_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => printSessions.id, { onDelete: "restrict" }),
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "restrict" }),
    ordinal: integer("ordinal").notNull(),
    result: text("result", { enum: ["G", "R"] }),
    gradedAt: timestamp("graded_at", { withTimezone: true }),
  },
  (t) => [
    uniqueIndex("print_session_items_session_ordinal_unique").on(
      t.sessionId,
      t.ordinal,
    ),
    uniqueIndex("print_session_items_session_question_unique").on(
      t.sessionId,
      t.questionId,
    ),
    index("print_session_items_question_idx").on(t.questionId),
  ],
);
