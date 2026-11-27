import { eq, sql } from "drizzle-orm";

import { db } from "@/db";
import { shengzi } from "@/features/list/schema";
import { pinyinFor } from "@/features/sheet/pinyin";
import { printSessionItems, printSessions } from "@/features/sheet/schema";

/**
 * Dev seed for the sheet tracers (stage-1 issue 01, phase 4 issue 01), dev
 * database only.
 *
 * `npm run seed:sheet` — one copy Sheet with two items; a new session each
 * run. `npm run seed:sheet -- recall` — one recall Sheet whose two 生字詞
 * carry a hint, idempotent: when a recall Sheet from an earlier run exists
 * it is left as it is. 學 hints 學校 and 誼 hints 友誼, so the printed hints
 * read □校 and 友□.
 */
const RECALL_GRADE = "p3" as const;

const RECALL_ITEMS = [
  { text: "學", hint: "學校" },
  { text: "誼", hint: "友誼" },
];

async function seedCopy() {
  const [session] = await db
    .insert(printSessions)
    .values({})
    .returning({ id: printSessions.id });

  await db.insert(printSessionItems).values([
    { sessionId: session.id, itemIndex: "1", text: "聰明", pinyin: "cōng míng", grade: "p3" },
    { sessionId: session.id, itemIndex: "2", text: "友誼", pinyin: "yǒu yì", grade: "p3" },
  ]);

  console.log(`seeded copy sheet session ${session.id} with 2 items`);
}

async function seedRecall() {
  const [existing] = await db
    .select({ id: printSessions.id })
    .from(printSessions)
    .where(eq(printSessions.kind, "recall"))
    .limit(1);
  if (existing) {
    console.log(`recall sheet already seeded: ${existing.id}`);
    return;
  }

  await db
    .insert(shengzi)
    .values(RECALL_ITEMS.map((item) => ({ ...item, grade: RECALL_GRADE })))
    .onConflictDoUpdate({
      target: shengzi.text,
      set: { hint: sql`excluded.hint`, updatedAt: new Date() },
    });

  const [session] = await db
    .insert(printSessions)
    .values({ kind: "recall" })
    .returning({ id: printSessions.id });
  await db.insert(printSessionItems).values(
    RECALL_ITEMS.map((item, index) => ({
      sessionId: session.id,
      itemIndex: String(index + 1),
      text: item.text,
      pinyin: pinyinFor(item.text),
      grade: RECALL_GRADE,
    })),
  );

  console.log(`seeded recall sheet session ${session.id} with 2 items`);
}

async function main() {
  if (process.argv[2] === "recall") {
    await seedRecall();
  } else {
    await seedCopy();
  }
  process.exit(0);
}

main();
