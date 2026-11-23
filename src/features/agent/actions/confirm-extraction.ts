"use server";

import { headers } from "next/headers";
import { z } from "zod";

import { getOrCreateDefaultBook, importManual } from "@/features/book";
import { auth } from "@/lib/auth";

import { appendThreadMessages } from "../messages";

/**
 * 確認收錄 Action（epic-06 spec B3 / AD-5 / AD-9 / FR-19）：HITL 的唯一
 * 入庫閘門——逐卡確認調 book.importManual（book 導出面，agent→book 單向邊
 * 合法；題目行經 bank.createQuestion 唯一寫入口創建，origin/uploader/status
 * 由其服務端裁定，客戶端不可偽造；share 為 FR-34 用戶選擇、透傳缺省私人）。
 * 未經本 Action 的提取候選**絕不**寫
 * questions / book_items。確認後在會話線落 user/assistant 消息（卡片交互
 * 留痕，FR-16 上下文連續）；捨棄的卡片瞬態消失、不留任何痕跡。
 */

const confirmInputSchema = z.object({
  /** 隨卡留痕的來源圖片鍵（AD-6 對象鍵；讀經 storage.publicUrl 還原）。 */
  imageKeys: z.array(z.string().min(1)).max(8).default([]),
  /** FR-34（epic-08 spec B3）：公開/私人為用戶選擇，缺省私人。 */
  share: z.enum(["private", "public"]).optional(),
  candidate: z.object({
    title: z.string().trim().min(1, "標題不可為空").max(120),
    bodyMd: z.string().trim().min(1, "題幹不可為空"),
    answerMd: z.string().trim().min(1, "答案不可為空"),
    analysisMd: z.string().trim().optional(),
    gradeTagId: z.uuid().optional(),
    topicTagId: z.uuid().optional(),
  }),
});

export type ConfirmExtractionInput = z.input<typeof confirmInputSchema>;

export type ConfirmExtractionResult =
  | { ok: true; questionId: string }
  | { ok: false; error: string };

export async function confirmExtraction(
  input: ConfirmExtractionInput,
): Promise<ConfirmExtractionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "請先登入" };
  const userId = session.user.id;

  const parsed = confirmInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "確認數據不正確，請檢查必填欄位",
    };
  }
  const { imageKeys, share, candidate } = parsed.data;

  try {
    // AD-9 唯一寫入口：importManual（book）組合 bank.createQuestion——
    // origin/uploader/status 全部服務端裁定；share 用戶選擇透傳、缺省私人
    // （FR-34，epic-08 spec B3）。
    const tagIds = [candidate.gradeTagId, candidate.topicTagId].filter(
      (id): id is string => typeof id === "string",
    );
    const imported = await importManual({
      title: candidate.title,
      bodyMd: candidate.bodyMd,
      answerMd: candidate.answerMd,
      analysisMd: candidate.analysisMd,
      tagIds: tagIds.length > 0 ? tagIds : undefined,
      share,
    });
    if (!imported.ok) return { ok: false, error: imported.error };

    // 卡片交互留痕（spec B3）：user 請求（含來源圖）+ assistant 結果；
    // 寫入經 messages.ts 唯一助手（與聊天 Route Handler 同一落庫路徑）。
    const book = await getOrCreateDefaultBook();
    await appendThreadMessages(userId, book.id, [
      {
        role: "user",
        contentMd: "📷 上傳圖片識題，請提取數學題",
        imageKeys,
      },
      {
        role: "assistant",
        contentMd: `已從圖片提取《${candidate.title}》，經你確認收錄進學習本。`,
      },
    ]);

    return { ok: true, questionId: imported.questionId };
  } catch (error) {
    console.error("[agent] confirmExtraction failed:", error);
    return { ok: false, error: "確認收錄失敗，請重試" };
  }
}
