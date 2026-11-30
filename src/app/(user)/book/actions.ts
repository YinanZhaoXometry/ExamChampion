"use server";

import {
  createSession,
  type CreateSessionInput,
  type CreateSessionResult,
} from "@/features/print";

/**
 * 路由層 Server Action 轉發（AD-11）：客戶端組件 `batch-print.tsx` 不直接
 * import `@/features/print` 桶文件（會把 queries.ts → db → postgres 拉進
 * 瀏覽器打包而報 `diagnostics_channel`/`net`/`tls` 缺失）。
 */
export async function createPrintSessionAction(
  input: CreateSessionInput,
): Promise<CreateSessionResult> {
  return createSession(input);
}
