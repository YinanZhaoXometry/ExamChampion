import { eq } from "drizzle-orm";

import { db } from "@/db";

import {
  DEFAULT_LIGHTS_WINDOW,
  DEFAULT_MASTERY_THRESHOLD,
  DEFAULT_SHEET_PICK_COUNT,
  DEFAULT_LOOKUP_AUTO_ADD,
} from "./constants";
import { userSettings } from "./schema";

/**
 * settings 查詢（AD-3 / AD-11）：全部以 userId 為入參並過濾。
 * 無記錄時返回默認值（3 / 8，grade 未設定）而不拋錯——新用戶開箱即用。
 */
export type UserSettings = {
  grade: string | null;
  masteryThreshold: number;
  lightsWindow: number;
  /** 語文的一鍵選字數量（phase 12 issue 03）；數學的讀取方不必理會。 */
  sheetPickCount: number;
  /** 語文的自動加入字庫（phase 13）；數學的讀取方不必理會。 */
  lookupAutoAdd: boolean;
};

export const DEFAULT_SETTINGS: UserSettings = {
  grade: null,
  masteryThreshold: DEFAULT_MASTERY_THRESHOLD,
  lightsWindow: DEFAULT_LIGHTS_WINDOW,
  sheetPickCount: DEFAULT_SHEET_PICK_COUNT,
  lookupAutoAdd: DEFAULT_LOOKUP_AUTO_ADD,
};

export async function getUserSettings(userId: string): Promise<UserSettings> {
  const rows = await db
    .select()
    .from(userSettings)
    .where(eq(userSettings.userId, userId))
    .limit(1);

  const row = rows[0];
  if (!row) return { ...DEFAULT_SETTINGS };

  return {
    grade: row.grade,
    masteryThreshold: row.masteryThreshold,
    lightsWindow: row.lightsWindow,
    sheetPickCount: row.sheetPickCount,
    lookupAutoAdd: row.lookupAutoAdd,
  };
}

/** practice epic 將 import（AD-8 閾值消費方）。 */
export async function getMasteryThreshold(userId: string): Promise<number> {
  return (await getUserSettings(userId)).masteryThreshold;
}

/** practice 紅綠燈窗口的唯一推導消費方入參（AD-8）。 */
export async function getLightsWindow(userId: string): Promise<number> {
  return (await getUserSettings(userId)).lightsWindow;
}
