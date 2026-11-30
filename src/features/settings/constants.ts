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
