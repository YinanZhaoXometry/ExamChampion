"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { after } from "next/server";

import {
  recomputeKeys,
  recomputeRecommendations,
} from "@/features/goals";
import {
  recordAttempt,
  type RecordAttemptInput,
  type RecordAttemptResult,
} from "@/features/practice";
import { auth } from "@/lib/auth";

/**
 * 練習頁路由層組合（AD-11 / spec B2 ①）：recordAttempt（practice 唯一判分
 * mutation，AD-8）成功後的第二動作 = 推薦快照重算（goals reco-service）。
 * **不在 practice 內 import goals**（無 feature 反向邊），組合歸路由層——
 * 同 settings 閾值接線模式；重算在 after() 內離線跑（LLM 不阻塞自報反饋，
 * AD-12），完成後 revalidate home，下次首頁渲染讀到新快照。
 */
export async function recordAttemptAction(
  input: RecordAttemptInput,
): Promise<RecordAttemptResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "請先登入後再記錄作答" };
  const userId = session.user.id;

  const result = await recordAttempt(input);
  if (!result.ok) return result;

  after(async () => {
    await recomputeRecommendations(userId);
    revalidatePath(recomputeKeys.home);
  });
  return result;
}
