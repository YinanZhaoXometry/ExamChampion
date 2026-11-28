import { eq } from "drizzle-orm";

import { db } from "@/db";
import { shengzi } from "@/features/list/schema";

import { devUserId } from "./dev-user";

/**
 * Dev seed for the scaffold tracer (stage-1 issue 01): one hardcoded 生字詞
 * for the dev account, idempotent by the user and the text.
 * Run: npm run seed:dev (after npm run seed:auth)
 */
async function main() {
  const userId = await devUserId();
  await db
    .insert(shengzi)
    .values({ userId, text: "聰明", grade: "p3" })
    .onConflictDoNothing({ target: [shengzi.userId, shengzi.text] });

  const rows = await db.select().from(shengzi).where(eq(shengzi.userId, userId));
  console.log(`seeded; the dev account's 生字詞 now: ${rows.length}`);
  process.exit(0);
}

main();
