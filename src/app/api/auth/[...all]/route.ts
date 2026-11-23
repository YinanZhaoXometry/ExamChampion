import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

// Better Auth 唯一 HTTP 入口（AD-4）：处理 /api/auth/* 全部端点
// （sign-in / sign-up / callback/google / get-session …）。
// proxy.ts 的 matcher 已排除 /api/auth，这里不做二次会话检查。
export const { GET, POST } = toNextJsHandler(auth.handler);
