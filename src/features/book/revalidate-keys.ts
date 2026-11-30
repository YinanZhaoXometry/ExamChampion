/**
 * book feature 的 revalidate 路徑常量（AD-11）：消費方 import 常量而非手寫
 * 字符串。/math/bank 路徑常量從 bank 導出面 import（路徑所有權歸 bank feature）。
 */
import { revalidateKeys as bankKeys } from "@/features/bank";

export const revalidateKeys = {
  book: "/math/book",
  home: "/math",
  bank: bankKeys.bank,
} as const;
