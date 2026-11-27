import { eq } from "drizzle-orm";

import { db } from "@/db";
import { auth } from "@/features/auth";
import { user } from "@/features/auth/schema";

/**
 * Dev seed for the auth tracer (phase 5 issue 01): one throwaway account,
 * made through the library's own sign-up, so a session can be seen working.
 * It carries no 生字詞 and is nobody's real account. Idempotent: an existing
 * account is left alone. Run: npm run seed:auth
 */
const DEV_EMAIL = "dev@exam-champion.local";
const DEV_PASSWORD = "dev-account-not-a-real-one";

async function main() {
  const [existing] = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, DEV_EMAIL))
    .limit(1);
  if (existing) {
    console.log(`dev account already exists: ${DEV_EMAIL}`);
    process.exit(0);
  }

  await auth.api.signUpEmail({
    body: { email: DEV_EMAIL, password: DEV_PASSWORD, name: DEV_EMAIL },
  });
  console.log(`made the dev account ${DEV_EMAIL} (password: ${DEV_PASSWORD})`);
  process.exit(0);
}

main();
