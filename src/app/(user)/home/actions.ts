"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { after } from "next/server";

import {
  appendRecoEvents,
  createGoal,
  recomputeKeys,
  recomputeRecommendations,
  updateGoal,
  type GoalActionResult,
  type GoalFieldsInput,
} from "@/features/goals";
import { auth } from "@/lib/auth";

/**
 * 首頁路由層組合（AD-11 / spec B2 ②）：目標保存（goals feature）＋ 推薦
 * 快照重算（goals reco-service）第二動作——同 settings/actions.ts 的閾值
 * 接線模式；重算在 after() 內離線跑（LLM 不阻塞保存響應，AD-12），完成後
 * 再 revalidate home，下一次渲染讀到新快照。feature 間組合不進 features/。
 */

async function sessionUserId(): Promise<string | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user.id ?? null;
}

/**
 * 目標保存（goalId null = 新建，否則更新）＋ 快照重算觸發（B2 ②）。
 * v1 只覆蓋 create/update（GoalForm 的保存對）；delete/setRecent 不觸發
 * （Deferred，Comments 已記）。
 */
export async function saveGoalAction(
  goalId: string | null,
  input: GoalFieldsInput,
): Promise<GoalActionResult> {
  const result = goalId
    ? await updateGoal(goalId, input)
    : await createGoal(input);
  if (!result.ok) return result;

  const userId = await sessionUserId();
  if (userId) {
    after(async () => {
      await recomputeRecommendations(userId);
      revalidatePath(recomputeKeys.home);
    });
  }
  return result;
}

/**
 * 推薦卡點擊埋點（B5/B6）：首頁「加入學習本」成功後由客戶端按鈕觸發。
 * 埋點失敗靜默吞掉（觀測數據永不影響用戶操作，B7 同款紀律）。
 */
export async function logRecoClickAction(questionId: string): Promise<void> {
  try {
    const userId = await sessionUserId();
    if (!userId) return;
    await appendRecoEvents(userId, [questionId], "click");
  } catch (e) {
    console.error(
      `[reco] 點擊埋點落庫失敗：${e instanceof Error ? e.message : String(e)}`,
    );
  }
}
