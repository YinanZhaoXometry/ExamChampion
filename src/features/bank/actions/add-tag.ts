"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { db } from "@/db";
import { auth } from "@/features/auth";

import { tags } from "../schema";
import { revalidateKeys } from "../revalidate-keys";

/**
 * addTag —— 兩級標籤體系的唯一新增入口（FR-4 / spec B1）。
 * 管理端專用：Server Action 內經 auth.api.getSession 復查 admin role（AD-4）。
 * 註：票面原文將本函數列於 queries.ts；實作落在 actions/（file-level "use server"），
 * 因 Server Action 必須位於指令標記檔案才能被客戶端元件導入使用（AD-1）。
 */
const addTagInputSchema = z.object({
  kind: z.enum(["grade", "topic"]),
  name: z.string().trim().min(1, "名稱不可為空").max(60),
});

export type AddTagInput = z.input<typeof addTagInputSchema>;

export type AddTagResult =
  | { ok: true; tagId: string }
  | { ok: false; error: string };

export async function addTag(input: AddTagInput): Promise<AddTagResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return { ok: false, error: "請先登入" };
  }
  if (session.user.role !== "admin") {
    return { ok: false, error: "僅限管理員操作" };
  }

  const parsed = addTagInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "輸入格式不正確" };
  }

  try {
    const [row] = await db
      .insert(tags)
      .values(parsed.data)
      .onConflictDoNothing({ target: [tags.kind, tags.name] })
      .returning({ id: tags.id });

    if (!row) {
      return { ok: false, error: "同名標籤已存在" };
    }

    revalidatePath(revalidateKeys.bank);
    revalidatePath(revalidateKeys.admin);
    return { ok: true, tagId: row.id };
  } catch (error) {
    console.error("[bank] addTag failed:", error);
    return { ok: false, error: "新增標籤失敗" };
  }
}
