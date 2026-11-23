/**
 * settings 對外導出面（AD-11）：跨 feature 只允許 import 本檔案。
 * practice epic 將 import getMasteryThreshold / getLightsWindow（AD-8）。
 * 客戶端組件請直接 import client-safe 葉模塊（constants / actions），
 * 本 barrel 會帶入 db（queries）。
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
export { saveSettings, type SaveSettingsInput, type SaveSettingsResult } from "./actions";
