import { sql } from "drizzle-orm";
import {
  boolean,
  date,
  index,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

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
