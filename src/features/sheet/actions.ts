"use server";

import { eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db";
import { UNAUTHORIZED, requireUser, type Refused } from "@/features/auth/session";
import { printSessionItems, printSessions } from "./schema";
import { isSheetKind } from "./constants";
import { pinyinFor, planSession } from "./pinyin";
import { applyMarking } from "./marking";
import { shengzi } from "@/features/list/schema";
import { validateHint } from "@/features/list/entries";

export type CreateSessionResult =
  | { ok: true; id: string }
  | Refused
  | { ok: false; reason: "invalid_kind" | "empty" };

/**
 * Server action for 生成練習紙 (stage-1 slice 02; phase 4 issue 02 gives it
 * the kind): intersect the picked ids with the still-not-known rows, snapshot
 * them into a session of the chosen kind with pinyin-pro-filled pinyin. The
 * session is read first and a kind outside the two is refused before
 * anything is read from the database; the kind is then fixed on the Sheet. No 生字詞 state is touched (RULE-3; marking is phase 3).
 */
export async function createPrintSession(
  input: { pickedIds: string[]; kind: string },
): Promise<CreateSessionResult> {
  if (!(await requireUser())) return UNAUTHORIZED;
  if (!isSheetKind(input.kind)) {
    return { ok: false, reason: "invalid_kind" };
  }
  const kind = input.kind;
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
      .values({ kind })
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
}): Promise<{ ok: true } | Refused> {
  if (!(await requireUser())) return UNAUTHORIZED;
  await db
    .update(printSessionItems)
    .set({ pinyin: input.pinyin.trim() })
    .where(eq(printSessionItems.id, input.itemId));
  revalidatePath("/print");
  return { ok: true };
}

export type UpdateHintResult =
  | { ok: true }
  | Refused
  | { ok: false; reason: "hint_too_long" | "not_found" };

/**
 * Server action for the hint input on a recall Sheet's preview (phase 4
 * issue 03, FR-10): the hint is saved to the 生字詞 itself, so every later
 * Sheet carries it. A blank clears it. The cap is the list domain's
 * validateHint, the same rule the 單個錄入 dialog goes through.
 */
export async function updateShengziHint(input: {
  shengziId: string;
  hint: string;
}): Promise<UpdateHintResult> {
  if (!(await requireUser())) return UNAUTHORIZED;
  const result = validateHint(input.hint);
  if (!result.ok) {
    return result;
  }
  const updated = await db
    .update(shengzi)
    .set({ hint: result.hint, updatedAt: new Date() })
    .where(eq(shengzi.id, input.shengziId))
    .returning({ id: shengzi.id });
  if (updated.length === 0) {
    return { ok: false, reason: "not_found" };
  }
  return { ok: true };
}

export type CompleteMarkingResult =
  | {
      ok: true;
      notKnown: number;
      known: number;
    }
  | Refused;

/**
 * Server action for ✅ 完成批改 (slice 02): applyMarking partitions the
 * session's items, the 生字詞 states flip per RULE-3, and the session is
 * marked with a timestamp. Idempotent — re-running sets the same states.
 */
export async function completeMarking(input: {
  sessionId: string;
  tappedIds: string[];
}): Promise<CompleteMarkingResult> {
  if (!(await requireUser())) return UNAUTHORIZED;
  const items = await db
    .select({ id: printSessionItems.id, text: printSessionItems.text })
    .from(printSessionItems)
    .where(eq(printSessionItems.sessionId, input.sessionId));
  const { notKnown, known } = applyMarking(items, input.tappedIds);
  // Session-item ids are unrelated to 生字詞 ids; the snapshot matches the
  // ledger by its unique text (glossary), so partition texts, not ids.
  const notKnownTexts = items
    .filter((item) => notKnown.includes(item.id))
    .map((item) => item.text);
  const knownTexts = items
    .filter((item) => known.includes(item.id))
    .map((item) => item.text);

  await db.transaction(async (tx) => {
    if (notKnownTexts.length > 0) {
      await tx
        .update(shengzi)
        .set({ state: "not_known", updatedAt: new Date() })
        .where(inArray(shengzi.text, notKnownTexts));
    }
    if (knownTexts.length > 0) {
      await tx
        .update(shengzi)
        .set({ state: "known", updatedAt: new Date() })
        .where(inArray(shengzi.text, knownTexts));
    }
    await tx
      .update(printSessions)
      .set({ status: "marked", markedAt: new Date() })
      .where(eq(printSessions.id, input.sessionId));
  });
  revalidatePath("/marking");
  revalidatePath("/list");
  revalidatePath("/print");
  return {
    ok: true,
    notKnown: notKnownTexts.length,
    known: knownTexts.length,
  };
}
