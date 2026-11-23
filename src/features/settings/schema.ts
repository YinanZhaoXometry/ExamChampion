import { integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";

/**
 * user_settings（spec B1）：與 user 1:1，userId 直接作主鍵。
 * 不設跨 feature FK——Better Auth 核心表由 CLI 生成（見 features/auth/schema.ts
 * 註記），外鍵耦合會使遷移脆弱；userId 一律來自 session，完整性由應用層保證
 * （與 B2 的 goal_topics 存標籤名同一取捨）。
 * grade 為香港學制代碼 P1..P6 / S1..S6（FR-6），null = 未設定。
 * masteryThreshold / lightsWindow 預設 3 / 8（FR-14 / FR-13，spec B3 clamp 1–10、5–10）。
 */
export const userSettings = pgTable("user_settings", {
  userId: text("user_id").primaryKey(),
  grade: text("grade"),
  masteryThreshold: integer("mastery_threshold").notNull().default(3),
  lightsWindow: integer("lights_window").notNull().default(8),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
