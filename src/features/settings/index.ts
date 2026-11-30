/**
 * settings 對外導出面（AD-11）：跨 feature 只允許 import 本檔案。
 * 設定寫入屬 Learning Transition（與掌握狀態重放、推薦快照重算原子聯動），
 * 統一經 `features/transitions` 的 `updateGuidance` 調用本模塊事務寫入器。
 */
export { revalidateKeys } from "./keys";
export {
  DEFAULT_LIGHTS_WINDOW,
  DEFAULT_MASTERY_THRESHOLD,
  GRADES,
  type Grade,
} from "./constants";
export {
  DEFAULT_SETTINGS,
  getLightsWindow,
  getMasteryThreshold,
  getUserSettings,
  type UserSettings,
} from "./queries";
export { getUserSettingsInTx, upsertUserSettingsInTx } from "./writers";
