import { db } from "@/db";
import { shengzi } from "@/features/list/schema";

/**
 * Dev seed for the scaffold tracer (issue 01): one hardcoded 生字詞 through
 * the data layer, idempotent by the unique text. Run: npm run seed:dev
 */
async function main() {
  await db
    .insert(shengzi)
    .values({ text: "聰明", grade: "p3" })
    .onConflictDoNothing({ target: shengzi.text });

  const rows = await db.select().from(shengzi);
  console.log(`seeded; shengzi rows now: ${rows.length}`);
  process.exit(0);
}

main();
