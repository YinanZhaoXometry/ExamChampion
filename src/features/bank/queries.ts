import { and, asc, desc, eq, inArray, or, sql } from "drizzle-orm";

import { db } from "@/db";
import { getUserRole } from "@/features/auth";

import { questionTags, questions, tags, votes } from "./schema";
import type { VoteValue } from "./vote";

/**
 * bank 查詢層（AD-11 / spec B5）：全部函數以會話 userId 為必要入參。
 * 例外口徑（ticket 01 驗收項）：votes 讀限兩類——公開計數聚合（up/down 總量）
 * 與會話本人投票行（myVote，帶 userId 謂詞）；題庫瀏覽屬「顯式公開讀」
 * （visibility='public' AND status='active'）——removed 題目永不出現（spec B6）。
 * 上傳者顯示名不在本層組裝：路由層經 auth feature 導出面取名（AD-11）。
 */

export type BankTagKind = "grade" | "topic";

export type TagRecord = typeof tags.$inferSelect;
export type QuestionRecord = typeof questions.$inferSelect;

export type BankTagSummary = {
  id: string;
  kind: BankTagKind;
  name: string;
};

export type BankQuestionListItem = {
  id: string;
  title: string;
  tags: BankTagSummary[];
  origin: "official" | "community" | "ai";
  uploaderId: string;
  upCount: number;
  downCount: number;
  /** 會話本人對此題的投票（0=未投/已取消；additive，epic-08 spec B6）。 */
  myVote: VoteValue;
  createdAt: Date;
};

export type BankQuestionDetail = QuestionRecord & { tags: BankTagSummary[] };

export type BankQuestionFilters = {
  gradeTagId?: string;
  topicTagId?: string;
};

/**
 * 題庫瀏覽列表（FR-5 / FR-36 / spec B5）：公開且未下架的題目，
 * 可按年級／知識點標籤篩選（來源 URL searchParams，ticket 03）。
 */
export async function listBankQuestions(
  userId: string,
  filters: BankQuestionFilters = {},
): Promise<BankQuestionListItem[]> {
  // 防禦：無會話即不讀（正式會話檢查在路由層）。
  if (!userId) return [];

  const publicActive = and(
    eq(questions.visibility, "public"),
    eq(questions.status, "active"),
  );

  // 標籤篩選：題目須帶有該標籤（year/知識點可同時生效，AND 語義）。
  const gradeScope = filters.gradeTagId
    ? inArray(
        questions.id,
        db
          .select({ id: questionTags.questionId })
          .from(questionTags)
          .where(eq(questionTags.tagId, filters.gradeTagId)),
      )
    : undefined;
  const topicScope = filters.topicTagId
    ? inArray(
        questions.id,
        db
          .select({ id: questionTags.questionId })
          .from(questionTags)
          .where(eq(questionTags.tagId, filters.topicTagId)),
      )
    : undefined;

  const rows = await db
    .select({
      id: questions.id,
      title: questions.title,
      origin: questions.origin,
      uploaderId: questions.uploaderId,
      createdAt: questions.createdAt,
    })
    .from(questions)
    .where(and(publicActive, gradeScope, topicScope))
    .orderBy(desc(questions.createdAt));

  if (rows.length === 0) return [];

  const questionIds = rows.map((r) => r.id);

  const tagRows = await db
    .select({
      questionId: questionTags.questionId,
      id: tags.id,
      kind: tags.kind,
      name: tags.name,
    })
    .from(questionTags)
    .innerJoin(tags, eq(questionTags.tagId, tags.id))
    .where(inArray(questionTags.questionId, questionIds))
    .orderBy(asc(tags.kind), asc(tags.name));

  // votes 聚合讀：只讀公開計數（一人一票的 up/down 總量），無用戶私有列。
  const voteRows = await db
    .select({
      questionId: votes.questionId,
      upCount: sql<number>`count(*) filter (where ${votes.value} = 1)`.mapWith(
        Number,
      ),
      downCount:
        sql<number>`count(*) filter (where ${votes.value} = -1)`.mapWith(Number),
    })
    .from(votes)
    .where(inArray(votes.questionId, questionIds))
    .groupBy(votes.questionId);

  const tagsByQuestion = new Map<string, BankTagSummary[]>();
  for (const t of tagRows) {
    const list = tagsByQuestion.get(t.questionId) ?? [];
    list.push({ id: t.id, kind: t.kind, name: t.name });
    tagsByQuestion.set(t.questionId, list);
  }
  const votesByQuestion = new Map(voteRows.map((v) => [v.questionId, v]));

  // 會話本人投票行（spec B6 myVote 高亮）：userId 謂詞讀，缺票即 0（未投）。
  const myVoteRows = await db
    .select({ questionId: votes.questionId, value: votes.value })
    .from(votes)
    .where(and(eq(votes.userId, userId), inArray(votes.questionId, questionIds)));
  const myVoteByQuestion = new Map(
    myVoteRows.map((v) => [v.questionId, v.value as VoteValue]),
  );

  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    tags: tagsByQuestion.get(r.id) ?? [],
    origin: r.origin,
    uploaderId: r.uploaderId,
    upCount: votesByQuestion.get(r.id)?.upCount ?? 0,
    downCount: votesByQuestion.get(r.id)?.downCount ?? 0,
    myVote: myVoteByQuestion.get(r.id) ?? 0,
    createdAt: r.createdAt,
  }));
}

/**
 * 依 id 單題讀（ epic 03 practice 生成/練習路徑的取數口）：
 * public + active **或上傳者本人** + active 的完整題目（含標籤）。
 * 練習自己錄入的 private 題是主路徑，故在 getQuestionsByIds 的公開讀基礎上
 * 放寬為「公開或本人」；removed 一律不可見。找不到/無權 → null（調用方落
 * 「題目不存在」分支）。additive 導出——不改 Lane A 既有函數面。
 */
export async function getQuestionForUser(
  userId: string,
  questionId: string,
): Promise<BankQuestionDetail | null> {
  if (!userId || !questionId) return null;

  const [row] = await db
    .select()
    .from(questions)
    .where(
      and(
        eq(questions.id, questionId),
        eq(questions.status, "active"),
        or(
          eq(questions.visibility, "public"),
          eq(questions.uploaderId, userId),
        ),
      ),
    )
    .limit(1);

  if (!row) return null;

  const tagRows = await db
    .select({
      questionId: questionTags.questionId,
      id: tags.id,
      kind: tags.kind,
      name: tags.name,
    })
    .from(questionTags)
    .innerJoin(tags, eq(questionTags.tagId, tags.id))
    .where(eq(questionTags.questionId, row.id))
    .orderBy(asc(tags.kind), asc(tags.name));

  return {
    ...row,
    tags: tagRows.map((t) => ({ id: t.id, kind: t.kind, name: t.name })),
  };
}

/**
 * 依 id 批量取題（顯式公開讀）：只回傳 public + active 的完整題目（含標籤）。
 * 供未來列印／Agent 等以題目 id 取數的路徑使用；管理端讀數見 listAdminQuestions。
 */
export async function getQuestionsByIds(
  userId: string,
  questionIds: string[],
): Promise<BankQuestionDetail[]> {
  if (!userId || questionIds.length === 0) return [];

  const rows = await db
    .select()
    .from(questions)
    .where(
      and(
        eq(questions.visibility, "public"),
        eq(questions.status, "active"),
        inArray(questions.id, questionIds),
      ),
    )
    .orderBy(desc(questions.createdAt));

  if (rows.length === 0) return [];

  const tagRows = await db
    .select({
      questionId: questionTags.questionId,
      id: tags.id,
      kind: tags.kind,
      name: tags.name,
    })
    .from(questionTags)
    .innerJoin(tags, eq(questionTags.tagId, tags.id))
    .where(
      inArray(
        questionTags.questionId,
        rows.map((r) => r.id),
      ),
    )
    .orderBy(asc(tags.kind), asc(tags.name));

  const tagsByQuestion = new Map<string, BankTagSummary[]>();
  for (const t of tagRows) {
    const list = tagsByQuestion.get(t.questionId) ?? [];
    list.push({ id: t.id, kind: t.kind, name: t.name });
    tagsByQuestion.set(t.questionId, list);
  }

  return rows.map((r) => ({ ...r, tags: tagsByQuestion.get(r.id) ?? [] }));
}

/**
 * 標籤清單（全站公開分類，顯式公開讀）：年級／知識點標籤全量（可按 kind 過濾）。
 * 不按用戶過濾列；userId 必傳以維持 AD-11 的會話入參約定。
 */
export async function listTags(
  userId: string,
  kind?: BankTagKind,
): Promise<TagRecord[]> {
  if (!userId) return [];

  return db
    .select()
    .from(tags)
    .where(kind ? eq(tags.kind, kind) : undefined)
    .orderBy(asc(tags.kind), asc(tags.name));
}

export type AdminQuestionListItem = {
  id: string;
  title: string;
  visibility: "private" | "public";
  origin: "official" | "community" | "ai";
  uploaderId: string;
  status: "active" | "removed";
  deletedAt: Date | null;
  createdAt: Date;
  tags: BankTagSummary[];
};

/**
 * 管理端題目清單（FR-3/37）：admin 专用讀——先以 userId 謂詞複查 admin role
 * （AD-4 兩層門禁的第二層的查詢側補強；路由另有 layout gate），再讀全表
 * （含 private 與 removed，供審核／下架列表）。這是本 feature 唯一允許
 * 無 visibility 過濾的表級讀，門禁即 userId 謂詞。
 */
export async function listAdminQuestions(
  userId: string,
): Promise<AdminQuestionListItem[]> {
  const role = await getUserRole(userId);
  if (role !== "admin") return [];

  const rows = await db
    .select()
    .from(questions)
    .orderBy(desc(questions.createdAt));

  if (rows.length === 0) return [];

  const tagRows = await db
    .select({
      questionId: questionTags.questionId,
      id: tags.id,
      kind: tags.kind,
      name: tags.name,
    })
    .from(questionTags)
    .innerJoin(tags, eq(questionTags.tagId, tags.id))
    .where(
      inArray(
        questionTags.questionId,
        rows.map((r) => r.id),
      ),
    )
    .orderBy(asc(tags.kind), asc(tags.name));

  const tagsByQuestion = new Map<string, BankTagSummary[]>();
  for (const t of tagRows) {
    const list = tagsByQuestion.get(t.questionId) ?? [];
    list.push({ id: t.id, kind: t.kind, name: t.name });
    tagsByQuestion.set(t.questionId, list);
  }

  return rows.map((r) => ({ ...r, tags: tagsByQuestion.get(r.id) ?? [] }));
}
