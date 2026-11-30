import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { user } from "@/features/auth/schema";

/**
 * 題庫 schema（AD-3 / AD-9）：questions 是唯一題目註冊表。
 * 列定義依 spec B1..B3：
 * - visibility：'private' | 'public'（預設 private，FR-34）
 * - origin：'official' | 'community' | 'ai'，由 createQuestion 服務端裁定（B4）
 * - status：'active' | 'removed'，管理員刪除 = 軟刪（B6，不物理刪）
 * 對 questions 的外鍵一律 RESTRICT（AD-9：禁止 CASCADE 吞掉 append-only 軌跡）。
 */
export const questions = pgTable(
  "questions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title").notNull(),
    bodyMd: text("body_md").notNull(),
    answerMd: text("answer_md").notNull(),
    analysisMd: text("analysis_md"),
    visibility: text("visibility", { enum: ["private", "public"] })
      .notNull()
      .default("private"),
    origin: text("origin", { enum: ["official", "community", "ai"] }).notNull(),
    uploaderId: text("uploader_id")
      .notNull()
      .references(() => user.id),
    status: text("status", { enum: ["active", "removed"] })
      .notNull()
      .default("active"),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("questions_visibility_status_idx").on(t.visibility, t.status),
    index("questions_uploader_idx").on(t.uploaderId),
  ],
);

/**
 * 兩級標籤體系（FR-4 / spec B1）：kind = 'grade'（年級）| 'topic'（知識點），
 * 同 kind 內名稱唯一；題目可打多標籤（經 question_tags join）。
 */
export const tags = pgTable(
  "tags",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    kind: text("kind", { enum: ["grade", "topic"] }).notNull(),
    name: text("name").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("tags_kind_name_unique").on(t.kind, t.name)],
);

/** 題目↔標籤 join（spec B1）：一題多標籤，同題同標籤唯一。 */
export const questionTags = pgTable(
  "question_tags",
  {
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "restrict" }),
    tagId: uuid("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
  },
  (t) => [
    uniqueIndex("question_tags_question_tag_unique").on(t.questionId, t.tagId),
    index("question_tags_tag_idx").on(t.tagId),
  ],
);

/**
 * 頂/踩投票（FR-35 / spec B3）：一人一票，unique(user_id, question_id)，
 * value ∈ {1, -1}。本 epic 只建表不建 UI（Epic 08 復用）。
 */
export const votes = pgTable(
  "votes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "restrict" }),
    value: integer("value").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    uniqueIndex("votes_user_question_unique").on(t.userId, t.questionId),
    index("votes_question_idx").on(t.questionId),
    check("votes_value_check", sql`${t.value} in (1, -1)`),
  ],
);
