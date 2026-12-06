import {
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { user } from "@/features/auth/schema";

import { GRADE_CODES, STATES, type GradeCode } from "./constants";

/**
 * Real Postgres enums for the two fixed sets (review finding: TS-only types
 * let any string into the table). Codes are English per math-champion
 * convention (AD-10 there); the Chinese labels live in constants.
 */
export const gradeEnum = pgEnum(
  "grade",
  GRADE_CODES as [GradeCode, ...GradeCode[]],
);
export const stateEnum = pgEnum(
  "entry_state",
  STATES.map((s) => s.code) as ["not_known", "known"],
);

/**
 * 生字詞 (glossary: docs/GLOSSARY.md): one character or word the child is
 * learning; unique by its trimmed text alone across the whole List, whatever
 * the 年級 (grilling decision 2026-11-27), and unique by its text within one
 * user's List (stage-2 PRD FR-14, RULE-5): two users may each have 聰明.
 * States follow RULE-3: creation defaults to not_known; only marking changes
 * state after creation — and, since phase 11, so does the owner setting a
 * 已會 word back by hand (標回未會). Uniqueness note: the index covers the raw
 * columns because every write path trims first (spec Implementation
 * Decisions; direct SQL is out of the contract).
 *
 * user_id is nullable only until the owner's one-time claim has given the
 * stage-1 rows a user (phase 5 issue 05); the application treats a row
 * without a user as nobody's — invisible and unchangeable.
 */
export const shengzi = pgTable(
  "shengzi",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").references(() => user.id, { onDelete: "cascade" }),
    text: text("text").notNull(),
    grade: gradeEnum("grade").notNull(),
    state: stateEnum("state").notNull().default("not_known"),
    // The hint (stage-2 PRD FR-10; glossary: hint): a short text that tells
    // the child which 生字詞 a pinyin means on a recall Sheet. Kept on the
    // 生字詞, never snapshotted on a Sheet; empty means none.
    hint: text("hint").notNull().default(""),
    // The review behind 已會 (phase 11; review.ts). knownAt: when it last
    // became 已會. reviewLevel: how many reviews it has passed since.
    // nextReviewAt: when the next one is due; null, nothing scheduled. The
    // state stays the RULE-3 pair — 待複習 and 穩固 are derived for display.
    knownAt: timestamp("known_at", { withTimezone: true }),
    reviewLevel: integer("review_level").notNull().default(0),
    nextReviewAt: timestamp("next_review_at", { withTimezone: true }),
    // The owner's corrected reading (phase 11): the pinyin typed over a
    // Sheet's prompt, kept on the 生字詞 the way the hint is, so the next
    // Sheet carries it; empty means derive it (sheet/pinyin.ts).
    pinyin: text("pinyin").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("shengzi_user_text_unique").on(t.userId, t.text)],
);
