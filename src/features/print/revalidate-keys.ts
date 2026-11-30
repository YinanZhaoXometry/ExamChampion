/**
 * print feature 的 revalidate 路徑常量（AD-11）：消費方 import 常量而非
 * 手寫路徑字符串；詳情路由是動態段，以函數形式提供。
 */
export const revalidateKeys = {
  print: "/math/print",
  printSession: (sessionId: string) => `/math/print/${sessionId}`,
} as const;
