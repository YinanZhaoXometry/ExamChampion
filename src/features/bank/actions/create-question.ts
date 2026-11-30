"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { db } from "@/db";
import { auth } from "@/features/auth";

import { revalidateKeys } from "../revalidate-keys";
import { insertMotherQuestionInTx } from "../writer";

/**
 * createQuestion —— 管理端題目新增 Server Action（AD-1 / AD-4 / AD-9）。
 * 底層調用全倉唯一 `insert(questions)` 寫入核 `insertMotherQuestionInTx`；
 * 學生端手錄與識題確認經 `transitions.curateStudyBook` 在同一事務內委派同一寫入核。
 */
const createQuestionInputSchema = z.object({
  title: z.string().trim().min(1, "標題不可為空").max(120),
  bodyMd: z.string().trim().min(1, "題幹不可為空"),
  answerMd: z.string().trim().min(1, "答案不可為空"),
  analysisMd: z.string().trim().optional(),
  tagIds: z.array(z.uuid()).max(20).optional(),
  share: z.enum(["private", "public"]).optional(),
  visibility: z.enum(["private", "public"]).optional(),
});

export type CreateQuestionInput = z.input<typeof createQuestionInputSchema>;

export type CreateQuestionResult =
  | { ok: true; questionId: string }
  | { ok: false; error: string };

export async function createQuestion(
  input: CreateQuestionInput,
): Promise<CreateQuestionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return { ok: false, error: "請先登入" };
  }

  const parsed = createQuestionInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "輸入格式不正確，請檢查必填欄位" };
  }
  const { title, bodyMd, answerMd, analysisMd, tagIds } = parsed.data;
  const visibility = parsed.data.share ?? parsed.data.visibility ?? "private";
  const role = session.user.role === "admin" ? "admin" : "user";

  try {
    const { questionId } = await db.transaction((tx) =>
      insertMotherQuestionInTx(tx, {
        userId: session.user.id,
        role,
        title,
        bodyMd,
        answerMd,
        analysisMd,
        tagIds,
        visibility,
      }),
    );

    revalidatePath(revalidateKeys.bank);
    revalidatePath(revalidateKeys.admin);
    return { ok: true, questionId };
  } catch (error) {
    console.error("[bank] createQuestion failed:", error);
    return { ok: false, error: "建立題目失敗，請確認所選標籤存在後重試" };
  }
}
