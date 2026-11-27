import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";

import { db } from "@/db";
import { env } from "@/env";

/**
 * The one auth instance (stage-2 PRD FR-12; epic-users), set up as
 * math-champion has it and cut down to what this app asks for: email and
 * password only, no email verification, no other provider (stage-2 PRD,
 * Non-goals). Sessions live in this app's own Postgres.
 *
 * What it keeps is cut down to the PRD's line. The library's required name
 * is the email address and no image is stored; a session's IP address and
 * user agent are blanked before they are stored. They are not switched off
 * at the source — the library still reads the address to rate-limit sign-in
 * and sign-up per address — only never written down.
 */
export const auth = betterAuth({
  secret: env().BETTER_AUTH_SECRET,
  ...(env().BETTER_AUTH_URL ? { baseURL: env().BETTER_AUTH_URL } : {}),
  database: drizzleAdapter(db, { provider: "pg" }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    requireEmailVerification: false,
  },
  databaseHooks: {
    user: {
      create: {
        before: async (newUser) => ({
          data: { ...newUser, name: newUser.email, image: null },
        }),
      },
    },
    session: {
      create: {
        before: async (newSession) => ({
          data: { ...newSession, ipAddress: null, userAgent: null },
        }),
      },
      update: {
        before: async (changed) => ({
          data: { ...changed, ipAddress: null, userAgent: null },
        }),
      },
    },
  },
  plugins: [nextCookies()],
});
