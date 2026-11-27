"use server";

import { revalidatePath } from "next/cache";

import { db } from "@/db";
import { shengzi } from "@/features/list/schema";
import { printSessionItems, printSessions } from "./schema";
import { pinyinFor, planSession } from "./pinyin";

export type CreateSessionResult =
  | { ok: true; id: string }
  | { ok: false; reason: "empty" };

/**
 * Server action for 生成練習紙 (slice 02): intersect the picked ids with the
 * still-not-known rows, snapshot them into a session with pinyin-pro-filled
 * pinyin. No 生字詞 state is touched (RULE-3; marking is phase 3).
 */
export async function createPrintSession(
  input: { pickedIds: string[] },
): Promise<CreateSessionResult> {
  const notKnown = await db
    .select({
      id: shengzi.id,
      text: shengzi.text,
      grade: shengzi.grade,
      state: shengzi.state,
    })
    .from(shengzi);
  const { items } = planSession(input.pickedIds, notKnown);
  if (items.length === 0) {
    return { ok: false, reason: "empty" };
  }

  const [session] = await db
    .insert(printSessions)
    .values({})
    .returning({ id: printSessions.id });
  await db.insert(printSessionItems).values(
    items.map((item) => ({
      sessionId: session.id,
      itemIndex: item.index,
      text: item.text,
      pinyin: pinyinFor(item.text),
      grade: item.grade,
    })),
  );
  revalidatePath("/print");
  return { ok: true, id: session.id };
}
