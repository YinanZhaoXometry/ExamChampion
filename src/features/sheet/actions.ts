"use server";

import { and, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db";
import { ownedRow, type NotFound } from "@/db/owned";
import { UNAUTHORIZED, requireUser, type Refused } from "@/features/auth/session";
import { sheetItems, sheets } from "./schema";
import { isRepetitions, isSheetKind } from "./constants";
import { pinyinFor, planSession } from "./pinyin";
import { markingTargets } from "./marking";
import { shengzi } from "@/features/list/schema";
import { validateHint } from "@/features/list/entries";

/**
 * This user's 生字詞 whose text is among the given: the marking flip reaches
 * only its own List (RULE-5).
 */
function ownedTexts(userId: string, texts: string[]) {
  return and(eq(shengzi.userId, userId), inArray(shengzi.text, texts));
}

export type CreateSessionResult =
  | { ok: true; id: string }
  | Refused
  | { ok: false; reason: "invalid_kind" | "invalid_repetitions" | "empty" };

/*
 * Every action here is the signed-in user's own (stage-2 PRD FR-14, RULE-5):
 * each reads the session first, then reads and writes this user's Sheets and
 * 生字詞 and nobody else's. An id that is not this user's answers not_found.
 */

/**
 * Server action for 生成練習紙 (stage-1 slice 02; phase 4 issue 02 gives it
 * the kind; phase 8 issue 03 the 每字寫幾遍; phase 11 the words due for
 * review): intersect the picked ids with what this Sheet's kind may take —
 * this user's 未會 rows on either kind, 已會 rows due for review on a 默寫
 * Sheet — and snapshot them into a session of the
 * chosen kind with pinyin-pro-filled pinyin. The session is read first and a
 * kind outside the two — or a 每字寫幾遍 outside 1–5 on a copy Sheet — is
 * refused before anything is read from the database; both are then fixed on
 * the Sheet (a recall Sheet writes once). No 生字詞 state is touched
 * (RULE-3; marking is phase 3).
 */
export async function createPrintSession(
  input: { pickedIds: string[]; kind: string; repetitions?: number },
): Promise<CreateSessionResult> {
  const user = await requireUser();
  if (!user) return UNAUTHORIZED;
  if (!isSheetKind(input.kind)) {
    return { ok: false, reason: "invalid_kind" };
  }
  const kind = input.kind;
  const repetitions = kind === "recall" ? 1 : input.repetitions;
  if (kind === "copy" && !isRepetitions(repetitions)) {
    return { ok: false, reason: "invalid_repetitions" };
  }
  const now = new Date();
  // Every word of the List with what planSession reads (phase 11): a 未會
  // word joins either kind, a 已會 word a 默寫 Sheet once its review is due.
  const candidates = await db
    .select({
      id: shengzi.id,
      text: shengzi.text,
      grade: shengzi.grade,
      state: shengzi.state,
      nextReviewAt: shengzi.nextReviewAt,
      pinyin: shengzi.pinyin,
    })
    .from(shengzi)
    .where(eq(shengzi.userId, user.id));
  const { items } = planSession(input.pickedIds, candidates, { kind, now });
  if (items.length === 0) {
    return { ok: false, reason: "empty" };
  }
  // A reading the owner corrected on an earlier Sheet is kept on the 生字詞
  // (phase 11); it travels onto this Sheet, the rest are derived.
  const corrected = new Map(candidates.map((row) => [row.id, row.pinyin]));

  const id = await db.transaction(async (tx) => {
    const [session] = await tx
      .insert(sheets)
      .values({ kind, repetitions, userId: user.id })
      .returning({ id: sheets.id });
    await tx.insert(sheetItems).values(
      items.map((item) => ({
        sessionId: session.id,
        itemIndex: item.index,
        shengziId: item.shengziId,
        text: item.text,
        pinyin: corrected.get(item.shengziId) || pinyinFor(item.text),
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
 * just prints blank. Only an item of this user's own Sheet is touched.
 */
export async function updateSessionItemPinyin(input: {
  itemId: string;
  pinyin: string;
}): Promise<{ ok: true } | Refused | NotFound> {
  const user = await requireUser();
  if (!user) return UNAUTHORIZED;
  const ownSheets = db
    .select({ id: sheets.id })
    .from(sheets)
    .where(eq(sheets.userId, user.id));
  const updated = await db
    .update(sheetItems)
    .set({ pinyin: input.pinyin.trim() })
    .where(
      and(
        eq(sheetItems.id, input.itemId),
        inArray(sheetItems.sessionId, ownSheets),
      ),
    )
    .returning({ id: sheetItems.id });
  if (updated.length === 0) {
    return { ok: false, reason: "not_found" };
  }
  revalidatePath("/print");
  return { ok: true };
}

export type UpdateHintResult =
  | { ok: true }
  | Refused
  | NotFound
  | { ok: false; reason: "hint_too_long" };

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
  const user = await requireUser();
  if (!user) return UNAUTHORIZED;
  const result = validateHint(input.hint);
  if (!result.ok) {
    return result;
  }
  const updated = await db
    .update(shengzi)
    .set({ hint: result.hint, updatedAt: new Date() })
    .where(ownedRow(shengzi, input.shengziId, user.id))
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
  | Refused
  | NotFound;

/**
 * Server action for ✅ 完成批改 (slice 02): markingTargets routes the RULE-3
 * partition, the 生字詞 states flip per RULE-3, and the session is marked
 * with a timestamp. Idempotent — re-running sets the same states. Another
 * user's session is not found and nothing flips.
 */
export async function completeMarking(input: {
  sessionId: string;
  tappedIds: string[];
}): Promise<CompleteMarkingResult> {
  const user = await requireUser();
  if (!user) return UNAUTHORIZED;
  const [session] = await db
    .select({ id: sheets.id })
    .from(sheets)
    .where(ownedRow(sheets, input.sessionId, user.id));
  if (!session) {
    return { ok: false, reason: "not_found" };
  }
  const items = await db
    .select({
      id: sheetItems.id,
      text: sheetItems.text,
      shengziId: sheetItems.shengziId,
    })
    .from(sheetItems)
    .where(eq(sheetItems.sessionId, input.sessionId));
  // Items carry their 生字詞's id, so the flip reaches a row whose text was
  // edited after printing; items without an id (made before the fix, or
  // whose 生字詞 is gone) fall back to the snapshot text within the user's
  // rows (fix/marking-after-text-edit).
  const targets = markingTargets(items, input.tappedIds);
  await db.transaction(async (tx) => {
    // One flip per RULE-3 half, by id where the link exists and by the
    // snapshot text where it does not.
    const flip = async (state: "known" | "not_known", ids: string[], texts: string[]) => {
      if (ids.length > 0) {
        await tx
          .update(shengzi)
          .set({ state, updatedAt: new Date() })
          .where(and(eq(shengzi.userId, user.id), inArray(shengzi.id, ids)));
      }
      if (texts.length > 0) {
        await tx
          .update(shengzi)
          .set({ state, updatedAt: new Date() })
          .where(ownedTexts(user.id, texts));
      }
    };
    await flip("not_known", targets.notKnownIds, targets.notKnownTexts);
    await flip("known", targets.knownIds, targets.knownTexts);
    await tx
      .update(sheets)
      .set({ status: "marked", markedAt: new Date() })
      .where(ownedRow(sheets, input.sessionId, user.id));
  });
  revalidatePath("/marking");
  revalidatePath("/list");
  revalidatePath("/print");
  return {
    ok: true,
    // Every item lands in exactly one bucket (the seam's own test pins it),
    // so all four lengths count the Sheet — the text buckets alone would
    // read 0/0 on every Sheet made after the fix (review finding).
    notKnown: targets.notKnownIds.length + targets.notKnownTexts.length,
    known: targets.knownIds.length + targets.knownTexts.length,
  };
}
