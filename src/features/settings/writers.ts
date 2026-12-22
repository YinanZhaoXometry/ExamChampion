import { eq } from "drizzle-orm";

import { db, type DbExecutor } from "@/db";

import { DEFAULT_SETTINGS, type UserSettings } from "./queries";
import { userSettings } from "./schema";

/**
 * settings 領域寫入器（AD-3 / AD-8）：非 "use server" 純服務端讀寫核，
 * 供 transitions 在同一事務內讀舊值、upsert 新值並配合 practice 重放掌握狀態。
 */
export async function getUserSettingsInTx(
  tx: DbExecutor,
  userId: string,
): Promise<UserSettings> {
  const [row] = await tx
    .select()
    .from(userSettings)
    .where(eq(userSettings.userId, userId))
    .limit(1);

  if (!row) return { ...DEFAULT_SETTINGS };

  return {
    grade: row.grade,
    masteryThreshold: row.masteryThreshold,
    lightsWindow: row.lightsWindow,
    sheetPickCount: row.sheetPickCount,
    lookupAutoAdd: row.lookupAutoAdd,
  };
}

export async function upsertUserSettingsInTx(
  tx: DbExecutor,
  userId: string,
  patch: {
    grade: string | null;
    masteryThreshold: number;
    lightsWindow: number;
  },
  now: Date,
): Promise<void> {
  const { grade, masteryThreshold, lightsWindow } = patch;
  await tx
    .insert(userSettings)
    .values({
      userId,
      grade,
      masteryThreshold,
      lightsWindow,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: userSettings.userId,
      set: {
        grade,
        masteryThreshold,
        lightsWindow,
        updatedAt: now,
      },
    });
}

/**
 * 一鍵選字數量（phase 12 issue 03）：語文的設定，不是 Learning Transition——
 * 掌握重放與推薦重算都不讀它，所以它有自己的寫入器，不經 transitions。
 * 只寫這一欄：第一次寫入時其餘三欄取預設值，之後原值不動。
 * 值的上下限由呼叫的 server action 以 isSheetPickCount 把關。
 */
export async function setSheetPickCount(
  userId: string,
  sheetPickCount: number,
  now: Date = new Date(),
): Promise<void> {
  await db
    .insert(userSettings)
    .values({ userId, sheetPickCount, updatedAt: now })
    .onConflictDoUpdate({
      target: userSettings.userId,
      set: { sheetPickCount, updatedAt: now },
    });
}

/**
 * 自動加入字庫（phase 13）：同樣是語文的設定，不是 Learning Transition，
 * 有自己的寫入器。只寫這一欄：第一次寫入時其餘欄取預設值，之後原值不動。
 * 值是否為 boolean 由呼叫的 server action 把關。
 */
export async function setLookupAutoAdd(
  userId: string,
  lookupAutoAdd: boolean,
  now: Date = new Date(),
): Promise<void> {
  await db
    .insert(userSettings)
    .values({ userId, lookupAutoAdd, updatedAt: now })
    .onConflictDoUpdate({
      target: userSettings.userId,
      set: { lookupAutoAdd, updatedAt: now },
    });
}
