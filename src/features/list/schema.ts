import { uuid, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

/**
 * 生字詞 (glossary: docs/GLOSSARY.md): one character or word the child is
 * learning; unique by its trimmed text alone across the whole List, whatever
 * the 年級 (grilling decision 2026-11-27). States follow RULE-3: creation
 * defaults to not_known; only marking (epic-marking-loop) changes state after
 * creation. Grade codes are English in the DB per math-champion convention
 * (AD-10 there); Chinese labels live in the feature's constants.
 */
export const shengzi = pgTable(
  "shengzi",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    text: text("text").notNull(),
    grade: text("grade", { enum: ["p1", "p2", "p3", "p4", "p5", "p6"] }).notNull(),
    state: text("state", { enum: ["known", "not_known"] })
      .notNull()
      .default("not_known"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("shengzi_text_unique").on(t.text)],
);
