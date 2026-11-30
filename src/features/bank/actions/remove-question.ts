"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { auth } from "@/features/auth";

import { questions } from "../schema";
import { revalidateKeys } from "../revalidate-keys";

/**
 * removeQuestion —— 管理端下架（FR-37 / spec B6）：軟刪。
 * status → 'removed' + deletedAt，數據不物理消失（AD-8/9：append-only
 * 軌跡的 RESTRICT 外鍵不受影響）；未來 practice 的 attempts 表不受波及。
 * Server Action 內經 auth.api.getSession 復查 admin role（AD-4）。
 */
const removeQuestionInputSchema = z.object({
  questionId: z.uuid(),
});

export type RemoveQuestionResult = { ok: true } | { ok: false; error: string };

export async function removeQuestion(input: {
  questionId: string;
}): Promise<RemoveQuestionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return { ok: false, error: "請先登入" };
  }
  if (session.user.role !== "admin") {
    return { ok: false, error: "僅限管理員操作" };
  }

  const parsed = removeQuestionInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "輸入格式不正確" };
  }

  try {
    const rows = await db
      .update(questions)
      .set({ status: "removed", deletedAt: new Date() })
      .where(
        and(
          eq(questions.id, parsed.data.questionId),
          eq(questions.status, "active"),
        ),
      )
      .returning({ id: questions.id });

    if (rows.length === 0) {
      return { ok: false, error: "題目不存在或已下架" };
    }

    revalidatePath(revalidateKeys.bank);
    revalidatePath(revalidateKeys.admin);
    return { ok: true };
  } catch (error) {
    console.error("[bank] removeQuestion failed:", error);
    return { ok: false, error: "下架失敗，請重試" };
  }
}
