import { db } from "@/db";
import { printSessionItems, printSessions } from "@/features/sheet/schema";

/**
 * Dev seed for the sheet tracer (issue 01): one session with two items,
 * idempotent by re-creating (dev database only). Run: npm run seed:sheet
 */
async function main() {
  const [session] = await db
    .insert(printSessions)
    .values({})
    .returning({ id: printSessions.id });

  await db.insert(printSessionItems).values([
    { sessionId: session.id, itemIndex: "1", text: "聰明", pinyin: "cōng míng", grade: "p3" },
    { sessionId: session.id, itemIndex: "2", text: "友誼", pinyin: "yǒu yì", grade: "p3" },
  ]);

  console.log(`seeded sheet session ${session.id} with 2 items`);
  process.exit(0);
}

main();
