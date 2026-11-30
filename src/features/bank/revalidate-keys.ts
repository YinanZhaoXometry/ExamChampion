/**
 * bank feature 的 revalidate 路徑常量（AD-11）：消費方 import 常量而非手寫字串。
 */
export const revalidateKeys = {
  bank: "/math/bank",
  admin: "/admin",
} as const;

export type RevalidateKey = (typeof revalidateKeys)[keyof typeof revalidateKeys];
