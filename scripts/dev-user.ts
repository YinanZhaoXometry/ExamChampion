import { eq } from "drizzle-orm";

import { db } from "@/db";
import { user } from "@/features/auth/schema";

/**
 * The dev account every dev seed hangs its rows on. `npm run seed:auth`
 * makes it; run that first. Nothing in the dev database belongs to nobody:
 * a row without a user is invisible until claimed.
 */
export const DEV_EMAIL = "dev@exam-champion.local";

/** The dev account's id, or the script stops and says why. */
export async function devUserId(): Promise<string> {
  const [dev] = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, DEV_EMAIL))
    .limit(1);
  if (!dev) {
    console.error(`No dev account (${DEV_EMAIL}). Run npm run seed:auth first.`);
    process.exit(1);
  }
  return dev.id;
}
