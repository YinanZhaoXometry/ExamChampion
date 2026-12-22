/**
 * settings 對外導出面（AD-11）：跨 feature 只允許 import 本檔案。
 * 設定寫入屬 Learning Transition（與掌握狀態重放、推薦快照重算原子聯動），
 * 統一經 `features/transitions` 的 `updateGuidance` 調用本模塊事務寫入器。
 * 例外只有語文的一鍵選字數量（phase 12 issue 03）：數學沒有地方讀它，
 * 走自己的寫入器 `setSheetPickCount`；語文的自動加入字庫（phase 13）同理，
 * 走 `setLookupAutoAdd`。
 */
export { revalidateKeys } from "./keys";
export {
  DEFAULT_LIGHTS_WINDOW,
  DEFAULT_LOOKUP_AUTO_ADD,
  DEFAULT_MASTERY_THRESHOLD,
  DEFAULT_SHEET_PICK_COUNT,
  GRADES,
  SHEET_PICK_COUNT_MAX,
  SHEET_PICK_COUNT_MIN,
  isSheetPickCount,
  type Grade,
} from "./constants";
export {
  DEFAULT_SETTINGS,
  getLightsWindow,
  getMasteryThreshold,
  getUserSettings,
  type UserSettings,
} from "./queries";
export {
  getUserSettingsInTx,
  setLookupAutoAdd,
  setSheetPickCount,
  upsertUserSettingsInTx,
} from "./writers";
