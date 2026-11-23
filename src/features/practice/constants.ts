/**
 * practice 的 client-safe 常量（AD-10 / spec B3）：DB 存英文枚舉
 * （numeric/samer/advanced），UI 中文標籤在本層映射——AD-10 只管 UI 字符串。
 * 客戶端組件直接 import 本葉模塊（不經 barrel，避免帶入 db）。
 */
export const STRATEGY_LABELS = {
  numeric: "數值替換",
  samer: "同類變式",
  advanced: "進階拔高",
} as const;

export type StrategyKey = keyof typeof STRATEGY_LABELS;

export const STRATEGY_DESCRIPTIONS = {
  numeric: "保持題幹邏輯與場景，僅替換核心數值，驗證計算與套用",
  samer: "同知識點、同解題思路，更換場景與表述，驗證舉一反三",
  advanced: "隱蔽已知條件或嵌套額外考點，難度略升，驗證深度拓展",
} as const;

/** 練習默認策略（票 04）：同類變式。 */
export const DEFAULT_STRATEGY: StrategyKey = "samer";
