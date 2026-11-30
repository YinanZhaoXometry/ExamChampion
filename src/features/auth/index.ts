import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";

import { db } from "@/db";
import { env } from "@/env";

const e = env();

// Google sign-in (the owner, 2026-11-30), offered only when both keys are
// set: the app runs without them, and the card then offers email only.
const google =
  e.GOOGLE_CLIENT_ID && e.GOOGLE_CLIENT_SECRET
    ? { clientId: e.GOOGLE_CLIENT_ID, clientSecret: e.GOOGLE_CLIENT_SECRET }
    : null;

/** Whether this deployment offers Google sign-in. */
export const GOOGLE_SIGN_IN = google !== null;

/**
 * The one auth instance (stage-2 PRD FR-12; epic-users), set up as
 * math-champion has it and cut down to what this app asks for: email and
 * password, no email verification, and since the two apps were merged
 * (phase 6) Google as well. Sessions live in this app's own Postgres.
 *
 * What it keeps is cut down. No image is stored. A session's IP address and
 * user agent are blanked before they are stored (the owner, 2026-11-30: no
 * IP is recorded). They are not switched off at the source — the library
 * still reads the address to rate-limit sign-in and sign-up per address —
 * only never written down. The name is what the provider sends: Google's
 * display name, which the 題庫 shows as the uploader; the app's own card
 * asks for none, so for an email sign-up it is the email address, and
 * `getUserDisplayNames` never shows one of those.
 *
 * `role` is the column math-champion keeps on user: /admin and its actions
 * read it off the session. `input: false`: a client can never set it.
 */
export const auth = betterAuth({
  secret: e.BETTER_AUTH_SECRET,
  ...(e.BETTER_AUTH_URL ? { baseURL: e.BETTER_AUTH_URL } : {}),
  database: drizzleAdapter(db, { provider: "pg" }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    requireEmailVerification: false,
  },
  ...(google ? { socialProviders: { google } } : {}),
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: true,
        defaultValue: "user",
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (newUser) => ({
          data: { ...newUser, image: null },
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

// What the other features may read about a user (came with math-champion).
export { getUserDisplayNames, getUserRole } from "./queries";
