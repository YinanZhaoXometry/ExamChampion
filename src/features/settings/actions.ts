"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { db } from "@/db";
import { auth } from "@/lib/auth";

import { GRADES } from "./constants";
import { revalidateKeys } from "./keys";
import { userSettings } from "./schema";

/**
 * settings 寫操作（AD-1：唯一 mutation 路徑；AD-3：僅寫本 feature 表）。
 * clamp 雙側的服務端一側（spec B3）：zod transform 收到 1–10 / 5–10，
 * 非法值不拒絕而是收邊——UI stepper 為客戶端一側。
 */

const clampInt = (min: number, max: number) =>
  z
    .number()
    .transform((n) => Math.min(max, Math.max(min, Math.round(n))));

const saveSettingsSchema = z.object({
  grade: z.union([z.enum(GRADES), z.null()]),
  masteryThreshold: clampInt(1, 10),
  lightsWindow: clampInt(5, 10),
});

export type SaveSettingsInput = {
  grade: string | null;
  masteryThreshold: number;
  lightsWindow: number;
};

export type SaveSettingsResult = { ok: true } | { ok: false; error: string };

export async function saveSettings(
  input: SaveSettingsInput,
): Promise<SaveSettingsResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "請先登入後再修改設定" };

  const parsed = saveSettingsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "設定格式不正確" };

  const { grade, masteryThreshold, lightsWindow } = parsed.data;
  const userId = session.user.id;

  // 1:1 upsert（B1）；AD-8 的閾值變更重算（practice.recomputeMastery）
  // 待 practice epic 落地後在此接入同一事務。
  await db
    .insert(userSettings)
    .values({ userId, grade, masteryThreshold, lightsWindow })
    .onConflictDoUpdate({
      target: userSettings.userId,
      set: { grade, masteryThreshold, lightsWindow, updatedAt: new Date() },
    });

  revalidatePath(revalidateKeys.settings);
  return { ok: true };
}
