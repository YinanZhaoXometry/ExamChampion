import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";

import { db } from "@/db";
import { env } from "@/env";

/**
 * 唯一鉴权实例（AD-4）：Better Auth + 仅 Google。
 * 会话存自家 PG（Drizzle adapter）；凭据只在此处解构。
 * admin role 校验发生在 /admin layout 与 admin Server Actions
 * （auth.api.getSession），本文件不做路由级授权。
 */
export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg" }),
  socialProviders: {
    google: {
      clientId: env().GOOGLE_CLIENT_ID,
      clientSecret: env().GOOGLE_CLIENT_SECRET,
    },
  },
  plugins: [nextCookies()],
});
