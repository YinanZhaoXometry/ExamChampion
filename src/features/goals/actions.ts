"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { listTags } from "@/features/bank";
import { db } from "@/db";
import { auth } from "@/lib/auth";

import { revalidateKeys } from "./keys";
import { clearRecentFlag, listGoals } from "./queries";
import { examGoals } from "./schema";

/**
 * goals 寫操作（AD-1：唯一 mutation 路徑；AD-3：僅寫本 feature 表）。
 * goal_topics ⊆ bank.listTags（spec B2）：經 bank index.ts 導出校驗，
 * 未知標籤拒絕並提示（FR-7）。錯誤形態為 { ok: false, error } 判別聯合。
 */

const goalFieldsSchema = z.object({
  name: z.string().trim().min(1, "目標名稱不可為空").max(80),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "日期格式須為 YYYY-MM-DD")
    .refine((v) => !Number.isNaN(new Date(`${v}T00:00:00`).getTime()), {
      message: "日期無效",
    }),
  goalTopics: z
    .array(z.string().trim().min(1))
    .max(30)
    .optional()
    .transform((a) => Array.from(new Set(a ?? []))),
});

export type GoalFieldsInput = {
  name: string;
  date: string;
  goalTopics?: string[];
};

export type GoalActionResult =
  | { ok: true; id?: string }
  | { ok: false; error: string };

/** 目標日不可早於今天（倒計時語義下無意義）；過期目標只能刪除。 */
function isNotPast(dateStr: string): boolean {
  const today = new Date().toISOString().slice(0, 10);
  return dateStr >= today;
}

/** 校驗 goal_topics ⊆ bank.listTags（spec B2）；返回錯誤文案或 null。 */
async function unknownTopics(
  userId: string,
  topics: string[],
): Promise<string | null> {
  if (topics.length === 0) return null;
  const tags = await listTags(userId, "topic");
  const tagNames = new Set(tags.map((t) => t.name));
  const unknown = topics.filter((t) => !tagNames.has(t));
  return unknown.length > 0 ? `未知考點標籤：${unknown.join("、")}` : null;
}

async function parseGoalInput(
  input: GoalFieldsInput,
): Promise<{ name: string; date: string; goalTopics: string[] } | { error: string }> {
  const parsed = goalFieldsSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "目標格式不正確" };
  }
  if (!isNotPast(parsed.data.date)) {
    return { error: "目標日期不可早於今天" };
  }
  return parsed.data;
}

export async function createGoal(input: GoalFieldsInput): Promise<GoalActionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "請先登入後再建立目標" };
  const userId = session.user.id;

  const data = await parseGoalInput(input);
  if ("error" in data) return { ok: false, error: data.error };

  const topicError = await unknownTopics(userId, data.goalTopics);
  if (topicError) return { ok: false, error: topicError };

  // 首個目標自動成為「最近目標」（FR-7 首頁 hero）；其餘由 setRecent 顯式 pin。
  const existing = await listGoals(userId);
  const isRecent = existing.length === 0;

  const [row] = await db
    .insert(examGoals)
    .values({ userId, ...data, isRecent })
    .returning({ id: examGoals.id });

  revalidatePath(revalidateKeys.home);
  return { ok: true, id: row?.id };
}

export async function updateGoal(
  id: string,
  input: GoalFieldsInput,
): Promise<GoalActionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "請先登入後再修改目標" };
  const userId = session.user.id;

  const data = await parseGoalInput(input);
  if ("error" in data) return { ok: false, error: data.error };

  const topicError = await unknownTopics(userId, data.goalTopics);
  if (topicError) return { ok: false, error: topicError };

  // userId 謂詞與 id 並列（AD-11，防 IDOR）；不動 isRecent（pin 由 setRecent 管）。
  const updated = await db
    .update(examGoals)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(examGoals.id, id), eq(examGoals.userId, userId)))
    .returning({ id: examGoals.id });

  if (updated.length === 0) return { ok: false, error: "目標不存在" };

  revalidatePath(revalidateKeys.home);
  return { ok: true, id };
}

export async function deleteGoal(id: string): Promise<GoalActionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "請先登入後再刪除目標" };
  const userId = session.user.id;

  const deleted = await db
    .delete(examGoals)
    .where(and(eq(examGoals.id, id), eq(examGoals.userId, userId)))
    .returning({ isRecent: examGoals.isRecent });

  if (deleted.length === 0) return { ok: false, error: "目標不存在" };

  // 刪除的是 pin 的最近目標 → 把剩餘目標中最近的未來目標提為最近；
  // 全部過期則取日期最晚者（getRecentGoal 的同款挑選規則）。
  if (deleted[0]?.isRecent) {
    const rest = await listGoals(userId);
    if (rest.length > 0) {
      const today = new Date().toISOString().slice(0, 10);
      const target = rest.find((g) => g.date >= today) ?? rest[rest.length - 1];
      if (target) {
        await db
          .update(examGoals)
          .set({ isRecent: true, updatedAt: new Date() })
          .where(and(eq(examGoals.id, target.id), eq(examGoals.userId, userId)));
      }
    }
  }

  revalidatePath(revalidateKeys.home);
  return { ok: true, id };
}

export async function setRecent(id: string): Promise<GoalActionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "請先登入" };
  const userId = session.user.id;

  const owned = await db
    .select({ id: examGoals.id })
    .from(examGoals)
    .where(and(eq(examGoals.id, id), eq(examGoals.userId, userId)))
    .limit(1);
  if (owned.length === 0) return { ok: false, error: "目標不存在" };

  // 先清後設，維持「每用戶至多一條 is_recent」不變式（partial unique index 兜底）。
  await clearRecentFlag(userId);
  await db
    .update(examGoals)
    .set({ isRecent: true, updatedAt: new Date() })
    .where(eq(examGoals.id, id));

  revalidatePath(revalidateKeys.home);
  return { ok: true, id };
}
