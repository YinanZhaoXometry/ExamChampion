import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";

import { db } from "@/db";
import { env } from "@/env";

/**
 * 唯一鉴权实例（AD-4，2026-11-23 修订）：Better Auth + Google 社交登入
 * + 郵箱密碼（emailAndPassword；演示/無 Google 帳號的家庭成員）。
 * 会话存自家 PG（Drizzle adapter）；凭据只在此处解构。
 * admin role 校验发生在 /admin layout 与 admin Server Actions
 * （auth.api.getSession），本文件不做路由级授权。
 */
export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg" }),
  emailAndPassword: {
    enabled: true,
    // 演示帳號需求：最低 8 位（Better Auth 默认），不强制複雜度（家庭自用）。
    minPasswordLength: 8,
    // 邮箱验证关闭（v1：无邮件服务；家庭自用信任模型，PRD [A8]）。
    requireEmailVerification: false,
  },
  user: {
    additionalFields: {
      // role 是 user 表的擴展列（features/auth/schema.ts）；宣告後進入
      // session.user 型別（AD-4）：/admin layout 與 admin Server Actions
      // 經 auth.api.getSession() 復查 role。input: false 禁止客戶端自行賦值。
      role: {
        type: "string",
        required: true,
        defaultValue: "user",
        input: false,
      },
    },
  },
  socialProviders: {
    google: {
      clientId: env().GOOGLE_CLIENT_ID,
      clientSecret: env().GOOGLE_CLIENT_SECRET,
    },
  },
  plugins: [nextCookies()],
});
