import { sql } from "drizzle-orm";
import {
  boolean,
  date,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { questions } from "@/features/bank/schema";

/**
 * exam_goals（spec B2 / FR-7）：多目標，每用戶可多行。
 * - goal_topics 存**標籤名數組**而非 FK——跨 feature FK 會把 bank 的表耦合進
 *   goals schema（AD-11）；名字在應用層經 bank.listTags 校驗，標籤改名容忍。
 * - date 為日期語義（B4）：mode "string" 存 'YYYY-MM-DD'，倒計時在客戶端算。
 * - isRecent 標記「最近目標」（FR-7 首頁只突出一個）；不設跨 feature FK 到
 *   auth 的 user 表（理由同 features/settings/schema.ts），userId 來自 session。
 * - 每用戶至多一條 is_recent 由應用層動作維護，DB 層以 partial unique index 兜底。
 */
export const examGoals = pgTable(
  "exam_goals",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    name: text("name").notNull(),
    date: date("date", { mode: "string" }).notNull(),
    goalTopics: text("goal_topics").array().notNull().default(sql`'{}'::text[]`),
    isRecent: boolean("is_recent").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("exam_goals_user_date_idx").on(t.userId, t.date),
    uniqueIndex("exam_goals_recent_unique")
      .on(t.userId)
      .where(sql`${t.isRecent}`),
  ],
);

/**
 * recommendations（spec B1 / AD-12）：智能推薦的**物化快照**，goals feature
 * 所有——LLM 只在重算時離線調用，首頁只讀本表（LLM 不在渲染路徑）。
 * - PK (user_id, question_id)：同一題在用戶快照中至多一行，重算整體替換。
 * - basis 'ai'｜'rule'：AI 重排成功標 'ai'；LLM 失敗整體回退標 'rule'
 *   （推薦區永不空，AD-12 Rule）。rank 從 1 起；reason 為推薦理由（繁體 ≤40 字）。
 * - question_id RESTRICT（同 attempts/book_items 口徑，AD-9 禁 CASCADE）；
 *   userId 不設跨 feature FK（同 exam_goals 取捨，userId 來自 session）。
 */
export const recommendations = pgTable(
  "recommendations",
  {
    userId: text("user_id").notNull(),
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "restrict" }),
    rank: integer("rank").notNull(),
    reason: text("reason").notNull(),
    basis: text("basis", { enum: ["ai", "rule"] }).notNull(),
    generatedAt: timestamp("generated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.questionId] })],
);

/**
 * reco_events（spec B6 / AD-12）：推薦展示/點擊埋點，M3/C2 評估基線——
 * v1 只落庫無面板（Deferred 已記）。append-only 事件行，無唯一約束
 * （每次渲染一條 impression 是誠實計數）；evaluator 查詢按
 * (user_id, question_id, event) 聚合，故索引對齊該形狀。
 */
export const recoEvents = pgTable(
  "reco_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "restrict" }),
    event: text("event", { enum: ["impression", "click"] }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("reco_events_user_question_event_idx").on(
      t.userId,
      t.questionId,
      t.event,
    ),
  ],
);
