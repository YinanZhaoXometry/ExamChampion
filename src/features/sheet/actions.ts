"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db";
import { printSessionItems, printSessions } from "./schema";
import { pinyinFor, planSession } from "./pinyin";
import { shengzi } from "@/features/list/schema";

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

  const id = await db.transaction(async (tx) => {
    const [session] = await tx
      .insert(printSessions)
      .values({})
      .returning({ id: printSessions.id });
    await tx.insert(printSessionItems).values(
      items.map((item) => ({
        sessionId: session.id,
        itemIndex: item.index,
        text: item.text,
        pinyin: pinyinFor(item.text),
        grade: item.grade,
      })),
    );
    return session.id;
  });
  revalidatePath("/print");
  return { ok: true, id };
}

/**
 * Server action for correcting a block's pinyin on the preview (slice 04,
 * FR-5): the edit persists to the session item, so the printed sheet — and
 * any later re-print — uses the corrected value. Empty string is allowed: it
 * just prints blank.
 */
export async function updateSessionItemPinyin(input: {
  itemId: string;
  pinyin: string;
}): Promise<{ ok: true }> {
  await db
    .update(printSessionItems)
    .set({ pinyin: input.pinyin.trim() })
    .where(eq(printSessionItems.id, input.itemId));
  revalidatePath("/print");
  return { ok: true };
}
