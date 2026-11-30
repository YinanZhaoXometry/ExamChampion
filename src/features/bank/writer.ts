import { and, eq, inArray, or } from "drizzle-orm";

import type { DbExecutor } from "@/db";

import { questionTags, questions, tags } from "./schema";

/**
 * bank 領域寫入器（AD-3 / AD-9 / AD-11）：
 * - insertMotherQuestionInTx 是全倉**唯一** `insert(questions)` 調用點（AD-9）：
 *   管理端 `createQuestion` Server Action 與學生端 `transitions.curateStudyBook`
 *   （手錄 + 識題確認）均委派本函數；
 * - origin / uploaderId / status 一律服務端裁定：
 *   viaExtraction=true → 'ai'；admin → 'official'；其餘 → 'community'。
 */
export async function insertMotherQuestionInTx(
  tx: DbExecutor,
  params: {
    userId: string;
    role: "user" | "admin";
    title: string;
    bodyMd: string;
    answerMd: string;
    analysisMd?: string;
    tagIds?: string[];
    visibility: "private" | "public";
    viaExtraction?: boolean;
  },
): Promise<{ questionId: string }> {
  const {
    userId,
    role,
    title,
    bodyMd,
    answerMd,
    analysisMd,
    tagIds,
    visibility,
    viaExtraction = false,
  } = params;

  const origin = viaExtraction
    ? ("ai" as const)
    : role === "admin"
      ? ("official" as const)
      : ("community" as const);

  const [row] = await tx
    .insert(questions)
    .values({
      title,
      bodyMd,
      answerMd,
      analysisMd: analysisMd ? analysisMd : null,
      visibility,
      origin,
      uploaderId: userId,
      status: "active",
    })
    .returning({ id: questions.id });

  if (tagIds && tagIds.length > 0) {
    const uniqueTagIds = [...new Set(tagIds)];
    await tx
      .insert(questionTags)
      .values(uniqueTagIds.map((tagId) => ({ questionId: row.id, tagId })));
  }

  return { questionId: row.id };
}

/** 過濾出對 userId 可見（公開或本人上傳）且 active 的題目 ID（保序去重）。 */
export async function filterVisibleQuestionIdsInTx(
  tx: DbExecutor,
  userId: string,
  questionIds: string[],
): Promise<string[]> {
  const uniqueIds = [...new Set(questionIds)];
  if (!userId || uniqueIds.length === 0) return [];

  const rows = await tx
    .select({ id: questions.id })
    .from(questions)
    .where(
      and(
        inArray(questions.id, uniqueIds),
        eq(questions.status, "active"),
        or(
          eq(questions.visibility, "public"),
          eq(questions.uploaderId, userId),
        ),
      ),
    );

  const visibleSet = new Set(rows.map((r) => r.id));
  return uniqueIds.filter((id) => visibleSet.has(id));
}

/** 讀取全部合法知識點（kind='topic'）標籤名稱集合（供目標考點校驗）。 */
export async function listTopicTagNamesInTx(
  tx: DbExecutor,
): Promise<Set<string>> {
  const rows = await tx
    .select({ name: tags.name })
    .from(tags)
    .where(eq(tags.kind, "topic"));
  return new Set(rows.map((r) => r.name));
}
