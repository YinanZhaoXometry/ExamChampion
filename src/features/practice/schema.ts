import {
  boolean,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { questions } from "@/features/bank/schema";

/**
 * practice schema（AD-8 / spec B1..B3）：append-only 作答軌跡、物化掌握狀態、
 * AI 變式池。user_id 不設跨 feature FK（同 exam_goals / user_settings 取捨：
 * Better Auth 核心表由 CLI 生成，userId 一律來自 session，完整性由應用層保證）；
 * 對 questions 的外鍵一律 RESTRICT（AD-9：禁止 CASCADE 吞掉 append-only 軌跡）。
 */

/**
 * attempts（spec B1 / FR-27 / FR-32）：append-only，**永不 update/delete**——
 * 糾錯 = 新增一條；result 'G'=對 / 'R'=錯；source 記屏幕自報或紙本批改。
 * variant_id 是來源備注列（AD-8：軌跡主鍵是母題 question_id）——變式永不刪除，
 * 故不設外鍵，僅作追溯用。
 */
export const attempts = pgTable(
  "attempts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "restrict" }),
    variantId: uuid("variant_id"),
    result: text("result", { enum: ["G", "R"] }).notNull(),
    source: text("source", { enum: ["screen", "paper"] }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("attempts_user_question_time_idx").on(t.userId, t.questionId, t.createdAt),
  ],
);

/**
 * question_mastery（spec B2 / AD-8）：掌握狀態物化於 (用戶, 母題)——
 * **不掛 book**（同一題在多本/移出後軌跡連續）。streak/mastered 只能在
 * attempt 寫入的同一事務內由 practice 唯一狀態機重算；attempts 不可變，
 * 掌握狀態永遠可經 recomputeMastery 全量重建。
 */
export const questionMastery = pgTable(
  "question_mastery",
  {
    userId: text("user_id").notNull(),
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "restrict" }),
    streak: integer("streak").notNull().default(0),
    mastered: boolean("mastered").notNull().default(false),
    masteredAt: timestamp("mastered_at", { withTimezone: true }),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.questionId] })],
);

/**
 * question_variants（spec B3 / AD-9）：AI 變式池，**表歸 practice 所有**，
 * 僅經其生成 Action 寫入。strategy 為 DB 英文枚舉（AD-10 只管 UI 字符串，
 * 中文標籤 數值替換/同類變式/進階拔高 在 UI 層映射）；行強制關聯母題。
 */
export const questionVariants = pgTable(
  "question_variants",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "restrict" }),
    strategy: text("strategy", {
      enum: ["numeric", "samer", "advanced"],
    }).notNull(),
    bodyMd: text("body_md").notNull(),
    answerMd: text("answer_md").notNull(),
    analysisMd: text("analysis_md").notNull(),
    createdByModel: text("created_by_model").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("question_variants_question_strategy_idx").on(t.questionId, t.strategy)],
);
