"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { db } from "@/db";
import { auth } from "@/lib/auth";

import { questionTags, questions } from "../schema";
import { revalidateKeys } from "../revalidate-keys";

/**
 * createQuestion —— 題目唯一寫入口（spec B4 / AD-9）。
 * 手錄、管理員新增、AI 確認、公開分享都是它的調用方。
 *
 * 服務端裁定的欄位（客戶端載荷不可傳入，輸入類型中不存在）：
 * - origin：按會話角色裁定——admin → 'official'，其餘 → 'community'；
 *   'ai' 將由 agent epic 的服務端確認路徑擴展本裁定函數，同樣不由客戶端傳入。
 * - uploader_id：取會話用戶。
 * - status：恆為 'active'（下架走軟刪 Action，見 B6）。
 * visibility 由調用方可選（FR-34/35：預設私人，公開分享需主動選擇），
 * 未傳時服務端套用預設 'private'。
 */
const createQuestionInputSchema = z.object({
  title: z.string().trim().min(1, "標題不可為空").max(120),
  bodyMd: z.string().trim().min(1, "題幹不可為空"),
  answerMd: z.string().trim().min(1, "答案不可為空"),
  analysisMd: z.string().trim().optional(),
  tagIds: z.array(z.uuid()).max(20).optional(),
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
  const { title, bodyMd, answerMd, analysisMd, tagIds, visibility } = parsed.data;

  // AD-9：origin / uploader_id / status 全部服務端裁定。
  const origin =
    session.user.role === "admin" ? ("official" as const) : ("community" as const);

  try {
    const questionId = await db.transaction(async (tx) => {
      const [row] = await tx
        .insert(questions)
        .values({
          title,
          bodyMd,
          answerMd,
          analysisMd: analysisMd ? analysisMd : null,
          visibility: visibility ?? "private",
          origin,
          uploaderId: session.user.id,
          status: "active",
        })
        .returning({ id: questions.id });

      if (tagIds && tagIds.length > 0) {
        await tx
          .insert(questionTags)
          .values(tagIds.map((tagId) => ({ questionId: row.id, tagId })));
      }

      return row.id;
    });

    revalidatePath(revalidateKeys.bank);
    revalidatePath(revalidateKeys.admin);
    return { ok: true, questionId };
  } catch (error) {
    console.error("[bank] createQuestion failed:", error);
    return { ok: false, error: "建立題目失敗，請確認所選標籤存在後重試" };
  }
}
