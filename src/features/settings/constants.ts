/** 年級代碼（FR-6）：香港學制小學 P1–P6、中學 S1–S6。客戶端可用（純常量）。 */
export const GRADES = [
  "P1",
  "P2",
  "P3",
  "P4",
  "P5",
  "P6",
  "S1",
  "S2",
  "S3",
  "S4",
  "S5",
  "S6",
] as const;

export type Grade = (typeof GRADES)[number];

/** 預設值（FR-14 閾值默認 3 / FR-13 窗口默認 8）。 */
export const DEFAULT_MASTERY_THRESHOLD = 3;
export const DEFAULT_LIGHTS_WINDOW = 8;

/**
 * 一鍵選字（phase 12 issue 03；owner 2026-12-06：「需要支持一键选择多个生字，
 * 比如15个，这个数量可以设置并且记忆在用户的个人设置中」）：選詞頁的
 * 「一鍵選字」一次勾選幾個未會生字詞。預設 15 與上下限 5–30 是教練的默認，
 * 待 owner 否決。客戶端可用（純常量）。
 */
export const SHEET_PICK_COUNT_MIN = 5;
export const SHEET_PICK_COUNT_MAX = 30;
export const DEFAULT_SHEET_PICK_COUNT = 15;

/**
 * 查過的字自動加入字庫（phase 13；owner 2026-12-22：「可以默认将这个字加入
 * 到我的语文生词本里」）：查字頁查過的字預設自動成為生字詞。開關放在查字頁
 * （不在設定頁）是教練的默認，待 owner 否決。客戶端可用（純常量）。
 */
export const DEFAULT_LOOKUP_AUTO_ADD = true;

export function isSheetPickCount(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= SHEET_PICK_COUNT_MIN &&
    value <= SHEET_PICK_COUNT_MAX
  );
}
