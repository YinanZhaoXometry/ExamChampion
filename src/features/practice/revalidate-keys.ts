/**
 * practice feature 的 revalidate 路徑常量（AD-11）：
 * 消費方 import 常量而非手寫路徑字符串；練習路由是動態段，以函數形式提供。
 */
export const revalidateKeys = {
  home: "/home",
  practiceQuestion: (questionId: string) => `/practice/${questionId}`,
} as const;
