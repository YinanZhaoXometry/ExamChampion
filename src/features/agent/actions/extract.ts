"use server";

import { headers } from "next/headers";
import { z } from "zod";

import { auth } from "@/features/auth";

import {
  extractQuestions,
  type ExtractionCandidate,
  type ExtractionDrop,
} from "../extraction";

/**
 * 識題提取入口 Action（epic-06 spec B3 / AD-5）：客戶端上傳圖片後調用。
 * 只做會話校驗 + 參數校驗 + 調 extractQuestions——候選**瞬態**返回給前端
 * 暫存（AD-5：未經用戶確認不落庫；確認走 confirm-extraction.ts →
 * book.importManual 唯一寫入口）。
 */

const extractInputSchema = z.object({
  imageKeys: z.array(z.string().min(1)).min(1, "請先上傳圖片").max(8),
});

export type ExtractFromImagesInput = z.input<typeof extractInputSchema>;

export type ExtractFromImagesResult =
  | {
      ok: true;
      candidates: ExtractionCandidate[];
      dropped: ExtractionDrop[];
    }
  | { ok: false; error: string };

export async function extractFromImages(
  input: ExtractFromImagesInput,
): Promise<ExtractFromImagesResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "請先登入" };
  const userId = session.user.id;

  const parsed = extractInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "提取參數不正確",
    };
  }

  try {
    const result = await extractQuestions(userId, parsed.data.imageKeys);
    return { ok: true, candidates: result.candidates, dropped: result.dropped };
  } catch (error) {
    console.error("[agent] extractFromImages failed:", error);
    return {
      ok: false,
      error:
        error instanceof Error && error.message.startsWith("[ai]")
          ? error.message.replace(/^\[ai\] /, "")
          : "識題失敗，請重試",
    };
  }
}
