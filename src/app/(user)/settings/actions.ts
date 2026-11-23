"use server";

import { recomputeMastery } from "@/features/practice";
import {
  saveSettings,
  type SaveSettingsInput,
  type SaveSettingsResult,
} from "@/features/settings";

/**
 * 路由層組合（AD-11）：設定保存（settings feature）＋ 閾值變更後的全量重算
 * （practice feature，AD-8）。不在 settings feature 內反向 import practice
 * ——practice→settings（讀閾值）這條邊已存在，反向會成環。
 * 兩步各自成事務；recompute 確定性冪等，失敗下次任意作答/再保存即修復。
 * epic-05 升級路徑：recomputeMastery 提供事務化變體後併入同一事務。
 */
export async function saveSettingsAction(
  input: SaveSettingsInput,
): Promise<SaveSettingsResult> {
  const result = await saveSettings(input);
  if (!result.ok) return result;
  await recomputeMastery();
  return result;
}
