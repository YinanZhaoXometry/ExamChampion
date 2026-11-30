/**
 * settings feature 的 revalidate 路徑常量（AD-11）：
 * 消費方 import 常量而非手寫路徑字符串。
 */
export const revalidateKeys = {
  settings: "/math/settings",
} as const;
