"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

import { getQuestionForUser } from "@/features/bank";
import { db } from "@/db";
import { auth } from "@/features/auth";

import { generateVariant, variantRequestSchema } from "../generation";
import { revalidateKeys } from "../revalidate-keys";
import type { QuestionVariantRecord } from "../queries";
import type { VariantStrategy } from "../generation";
import { questionVariants } from "../schema";

/**
 * createVariant（AD-5 / AD-9 / spec B8）：母題強制關聯地寫入一條
 * question_variants。生成（含自檢）失敗 → `[ai]` 錯誤轉為判別聯合返回，
 * **不寫庫**；自檢通過才 insert 並記錄 created_by_model。
 * 注意本文件為 "use server"：只導出異步函數（schema 等放 generation.ts）。
 */

export type CreateVariantInput = {
  questionId: string;
  strategy: VariantStrategy;
};

export type VariantActionResult =
  | { ok: true; reused: boolean; variant: QuestionVariantRecord }
  | { ok: false; error: string };

/** 生成並入庫的共用路徑（generate-for-question 的池空分支復用）。 */
export async function generateAndStoreVariant(
  userId: string,
  questionId: string,
  strategy: VariantStrategy,
): Promise<
  | { ok: true; variant: QuestionVariantRecord }
  | { ok: false; error: string }
> {
  // 身分自證（phase1 評審 MED）：exported "use server" 函數一律從會話重推
  // 呼叫者，不信任參數 userId（與全倉 Server Action 紀律對齊）。
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || session.user.id !== userId) {
    return { ok: false, error: "請先登入" };
  }

  const question = await getQuestionForUser(userId, questionId);
  if (!question) return { ok: false, error: "題目不存在或無權訪問" };

  let draft;
  try {
    draft = await generateVariant(
      {
        id: question.id,
        title: question.title,
        bodyMd: question.bodyMd,
        answerMd: question.answerMd,
        analysisMd: question.analysisMd,
      },
      strategy,
    );
  } catch (e) {
    // `[ai]` 前綴錯誤（生成或自檢失敗）→ 判別聯合返回，不向客戶端拋裸異常。
    return {
      ok: false,
      error: e instanceof Error ? e.message : "[ai] 變式生成失敗：未知錯誤",
    };
  }

  const [row] = await db
    .insert(questionVariants)
    .values({
      questionId: question.id,
      strategy,
      bodyMd: draft.bodyMd,
      answerMd: draft.answerMd,
      analysisMd: draft.analysisMd,
      createdByModel: draft.createdByModel,
    })
    .returning();

  revalidatePath(revalidateKeys.practiceQuestion(questionId));
  return { ok: true, variant: row! };
}

export async function createVariant(
  input: CreateVariantInput,
): Promise<VariantActionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "請先登入後再生成變式" };
  const userId = session.user.id;

  const parsed = variantRequestSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "生成參數不正確",
    };
  }

  const outcome = await generateAndStoreVariant(
    userId,
    parsed.data.questionId,
    parsed.data.strategy,
  );
  if (!outcome.ok) return outcome;
  return { ok: true, reused: false, variant: outcome.variant };
}
