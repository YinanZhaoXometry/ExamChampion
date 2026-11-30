"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { db } from "@/db";
import { auth } from "@/features/auth";

import { revalidateKeys } from "./revalidate-keys";
import { books } from "./schema";

/**
 * book 葉動作層（AD-1）：
 * - createBook：新建空學習本（不改變題目成員與掌握狀態，非 Learning Transition）。
 * - 題目收錄、移出、手動錄入與識題確認屬 Learning Transition，統一走
 *   `features/transitions` 的 `curateStudyBook`（底層調用 `book/writers.ts`）。
 */

const createBookInputSchema = z.object({
  name: z.string().trim().min(1, "名稱不可為空").max(60),
});

export type CreateBookInput = z.input<typeof createBookInputSchema>;

export type CreateBookResult =
  | { ok: true; bookId: string }
  | { ok: false; error: string };

export async function createBook(
  input: CreateBookInput,
): Promise<CreateBookResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "請先登入" };

  const parsed = createBookInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "名稱格式不正確",
    };
  }

  try {
    const [row] = await db
      .insert(books)
      .values({ userId: session.user.id, name: parsed.data.name })
      .returning({ id: books.id });
    revalidatePath(revalidateKeys.book);
    return { ok: true, bookId: row.id };
  } catch (error) {
    console.error("[book] createBook failed:", error);
    return { ok: false, error: "建立學習本失敗，請重試" };
  }
}
