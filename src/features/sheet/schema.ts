import {
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { user } from "@/features/auth/schema";
import { gradeEnum, shengzi } from "@/features/list/schema";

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

/**
 * The kind of Sheet (stage-2 PRD FR-8; glossary: kind): copy shows each 生字詞
 * to copy, recall asks the child to write it from memory. One Sheet has one
 * kind, fixed when it is created. Sheets made before phase 4 are copy.
 */
export const sheetKindEnum = pgEnum("sheet_kind", ["copy", "recall"]);

export const printSessions = pgTable("print_sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  status: sessionStatusEnum("status").notNull().default("printed"),
  kind: sheetKindEnum("kind").notNull().default("copy"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  markedAt: timestamp("marked_at", { withTimezone: true }),
  // Who made the Sheet (stage-2 PRD FR-14, RULE-5). Nullable only until the
  // stage-1 rows are claimed (phase 5 issue 05).
  userId: text("user_id").references(() => user.id, { onDelete: "cascade" }),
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
    // The 生字詞 this item was made from (fix/marking-after-text-edit):
    // marking and the hint match by id, so a text edited after printing is
    // still reached. Null on items made before the fix whose backfill found
    // no row (a deleted or already-edited 生字詞); those fall back to the
    // snapshot text.
    shengziId: uuid("shengzi_id").references(() => shengzi.id, {
      onDelete: "set null",
    }),
    grade: gradeEnum("grade").notNull(),
  },
  (t) => [uniqueIndex("print_session_item_index").on(t.sessionId, t.itemIndex)],
);
