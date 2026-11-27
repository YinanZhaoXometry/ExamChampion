import {
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { gradeEnum } from "@/features/list/schema";

/**
 * Print sessions (epic-sheet-print, spec Implementation Decisions): a
 * session snapshots what was printed. It never changes 生字詞 states — that
 * is epic-marking-loop's act (RULE-3). status: printed until marking flips
 * it to marked (phase 3).
 */
export const sessionStatusEnum = pgEnum("session_status", [
  "printed",
  "marked",
]);

export const printSessions = pgTable("print_sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  status: sessionStatusEnum("status").notNull().default("printed"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  markedAt: timestamp("marked_at", { withTimezone: true }),
});

export const printSessionItems = pgTable(
  "print_session_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => printSessions.id, { onDelete: "cascade" }),
    itemIndex: text("item_index").notNull(),
    text: text("text").notNull(),
    // The pinyin snapshot: filled by pinyin-pro at creation, owner-correctable
    // on the preview (FR-5). Empty string prints blank.
    pinyin: text("pinyin").notNull().default(""),
    grade: gradeEnum("grade").notNull(),
  },
  (t) => [uniqueIndex("print_session_item_index").on(t.sessionId, t.itemIndex)],
);
