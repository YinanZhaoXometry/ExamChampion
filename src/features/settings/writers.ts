import { eq } from "drizzle-orm";

import type { DbExecutor } from "@/db";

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
