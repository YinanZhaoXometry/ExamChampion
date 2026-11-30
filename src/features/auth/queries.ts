import { eq, inArray } from "drizzle-orm";

import { db } from "@/db";

import { user } from "./schema";
import { shownName } from "./display-name";

/**
 * auth feature 查詢（AD-3/11）：跨 feature 需要用戶資料時經本導出面。
 */

/** 取用戶角色（供 admin 門禁複查，如 bank.listAdminQuestions）。 */
export async function getUserRole(
  userId: string,
): Promise<"user" | "admin" | null> {
  if (!userId) return null;

  const [row] = await db
    .select({ role: user.role })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);

  return row?.role ?? null;
}

/** 批量取用戶顯示名（題庫署名 FR-36 等路由層組合場景）。 */
export async function getUserDisplayNames(
  userIds: string[],
): Promise<Record<string, string>> {
  if (userIds.length === 0) return {};

  const rows = await db
    .select({ id: user.id, name: user.name })
    .from(user)
    .where(inArray(user.id, userIds));

  return Object.fromEntries(rows.map((r) => [r.id, shownName(r.name)]));
}
