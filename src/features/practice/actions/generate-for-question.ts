"use server";

import { headers } from "next/headers";

import { auth } from "@/features/auth";

import { variantRequestSchema } from "../generation";
import { listVariantsForQuestion } from "../queries";
import {
  generateAndStoreVariant,
  type VariantActionResult,
} from "./create-variant";

/**
 * generateForQuestion（spec B10）：練習入口「出變式」的唯一 Action——
 * **優先復用已生成變式池（輪換），池空才調 LLM 新生成**（免費檔限速護欄）。
 * 輪換實現：同策略池內隨機取一；B10 的硬約束「已有變式時不再調 LLM」
 * 由本分支結構保證（pool 非空即 return，不觸達 generateVariant）。
 */
export type GenerateForQuestionInput = {
  questionId: string;
  strategy: "numeric" | "samer" | "advanced";
};

export async function generateForQuestion(
  input: GenerateForQuestionInput,
): Promise<VariantActionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "請先登入後再練習" };
  const userId = session.user.id;

  const parsed = variantRequestSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "生成參數不正確",
    };
  }
  const { questionId, strategy } = parsed.data;

  const pool = await listVariantsForQuestion(userId, questionId, strategy);
  if (pool.length > 0) {
    const picked = pool[Math.floor(Math.random() * pool.length)]!;
    return { ok: true, reused: true, variant: picked };
  }

  const outcome = await generateAndStoreVariant(userId, questionId, strategy);
  if (!outcome.ok) return outcome;
  return { ok: true, reused: false, variant: outcome.variant };
}
