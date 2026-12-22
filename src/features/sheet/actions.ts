"use server";

import { and, eq, inArray, or } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db";
import { ownedRow, type NotFound } from "@/db/owned";
import { UNAUTHORIZED, requireUser, type Refused } from "@/features/auth/session";
import { isSheetPickCount, setSheetPickCount } from "@/features/settings";
import { sheetItems, sheets } from "./schema";
import { isRepetitions, isSheetKind } from "./constants";
import { pinyinFor, planSession } from "./pinyin";
import { markingTargets, nextReviewState } from "./marking";
import { shengzi } from "@/features/list/schema";
import { validateHint } from "@/features/list/entries";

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
 * just prints blank. Phase 11: the reading is saved to the 生字詞 the item
 * came from as well, the way the hint is, in one transaction with the item —
 * so the next Sheet carries it (an empty one means derive it again). Only an
 * item of this user's own Sheet is touched.
 */
export async function updateSessionItemPinyin(input: {
  itemId: string;
  pinyin: string;
}): Promise<{ ok: true } | Refused | NotFound> {
  const user = await requireUser();
  if (!user) return UNAUTHORIZED;
  const pinyin = input.pinyin.trim();
  const ownSheets = db
    .select({ id: sheets.id })
    .from(sheets)
    .where(eq(sheets.userId, user.id));
  const updated = await db.transaction(async (tx) => {
    const [item] = await tx
      .update(sheetItems)
      .set({ pinyin })
      .where(
        and(
          eq(sheetItems.id, input.itemId),
          inArray(sheetItems.sessionId, ownSheets),
        ),
      )
      .returning({
        id: sheetItems.id,
        text: sheetItems.text,
        shengziId: sheetItems.shengziId,
      });
    if (!item) return false;
    // An item without a 生字詞 (made before the link, or its 生字詞 is gone)
    // keeps its reading on the Sheet alone; so does one whose 生字詞 was
    // re-worded since — a reading belongs to the text it was read for.
    if (item.shengziId) {
      await tx
        .update(shengzi)
        .set({ pinyin, updatedAt: new Date() })
        .where(
          and(
            ownedRow(shengzi, item.shengziId, user.id),
            eq(shengzi.text, item.text),
          ),
        );
    }
    return true;
  });
  if (!updated) {
    return { ok: false, reason: "not_found" };
  }
  revalidatePath("/print");
  return { ok: true };
}

export type UpdateHintResult =
  | { ok: true; hint: string }
  | Refused
  | NotFound
  | { ok: false; reason: "hint_too_long" };

/**
 * Server action for the hint input on a recall Sheet's preview (phase 4
 * issue 03, FR-10): the hint is saved to the 生字詞 itself, so every later
 * Sheet carries it. A blank clears it. The cap is the list domain's
 * validateHint, the same rule the 單個錄入 dialog goes through — and its
 * conversion to Traditional (phase 14, RULE-8), so the hint as stored comes
 * back: the preview then shows and prints that, not what was typed.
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
    .returning({ hint: shengzi.hint });
  if (updated.length === 0) {
    return { ok: false, reason: "not_found" };
  }
  return { ok: true, hint: updated[0].hint };
}

export type UpdateSheetPickCountResult =
  | { ok: true }
  | Refused
  | { ok: false; reason: "invalid_count" };

/**
 * Server action for 一鍵選字數量 on 設定 (phase 12 issue 03; the owner,
 * 2026-12-06: 「这个数量可以设置并且记忆在用户的个人设置中」): saves how many
 * 未會 words the picker's 一鍵選字 ticks, on the signed-in user's own settings
 * row. It is no Learning Transition — nothing in 數學 reads the count — so it
 * does not go through updateGuidance, as the knobs beside it on the form do.
 * A count outside 5–30 is refused before anything is written; the picker
 * reads the new count the next time it renders.
 */
export async function updateSheetPickCount(input: {
  count: number;
}): Promise<UpdateSheetPickCountResult> {
  const user = await requireUser();
  if (!user) return UNAUTHORIZED;
  if (!isSheetPickCount(input.count)) {
    return { ok: false, reason: "invalid_count" };
  }
  await setSheetPickCount(user.id, input.count);
  revalidatePath("/print");
  return { ok: true };
}

export type DeleteSheetResult = { ok: true } | Refused | NotFound;

/**
 * Server action for 刪除 on a card of /marking (phase 12 epic 2 issue 02; the
 * owner, 2026-12-06: 「批改列表需要支持删除」): removes the Sheet, its items
 * with it (they cascade) and its marking record. The 生字詞 are not touched —
 * a marked Sheet leaves the states its marking gave, and RULE-3 is not run
 * backwards — so the child's 已會 and 未會 are the same after a delete. Only
 * the signed-in user's own Sheet is found (RULE-5); another user's id answers
 * not_found and nothing is removed.
 */
export async function deleteSheet(input: { sessionId: string }): Promise<DeleteSheetResult> {
  const user = await requireUser();
  if (!user) return UNAUTHORIZED;
  const deleted = await db
    .delete(sheets)
    .where(ownedRow(sheets, input.sessionId, user.id))
    .returning({ id: sheets.id });
  if (deleted.length === 0) {
    return { ok: false, reason: "not_found" };
  }
  revalidatePath("/marking");
  revalidatePath("/print");
  return { ok: true };
}

export type CompleteMarkingResult =
  | {
      ok: true;
      notKnown: number;
      known: number;
    }
  | Refused
  | NotFound
  | { ok: false; reason: "already_marked" };

// What marking writes to one 生字詞's review columns.
type ReviewWrite = {
  state: "not_known" | "known";
  reviewLevel: number;
  nextReviewAt: Date | null;
  knownAt?: Date | null;
};

/**
 * Server action for ✅ 完成批改 (slice 02; phase 11 moves each word along the
 * review): markingTargets routes the RULE-3 partition — a tapped item's 生字詞
 * to 未會, every other item's to 已會 — and nextReviewState says what each
 * word's schedule becomes: a tapped word's is cleared; a word newly 已會 gets
 * its first review in three days; a word that was 已會 already passes one
 * review only on a 默寫 Sheet and only if it was due — otherwise it is left
 * as it is. Words with the same outcome share one statement. The session is
 * marked with a timestamp, under a lock on its row. A Sheet already marked
 * is refused — a second run would move a reviewed word along again. Another
 * user's session is not found and nothing flips.
 */
export async function completeMarking(input: {
  sessionId: string;
  tappedIds: string[];
}): Promise<CompleteMarkingResult> {
  const user = await requireUser();
  if (!user) return UNAUTHORIZED;
  const now = new Date();
  const outcome = await db.transaction(async (tx) => {
    // The Sheet's row is locked for the transaction: two runs on one Sheet
    // queue up here and the second finds it marked.
    const [session] = await tx
      .select({ id: sheets.id, status: sheets.status, kind: sheets.kind })
      .from(sheets)
      .where(ownedRow(sheets, input.sessionId, user.id))
      .for("update");
    if (!session) {
      return { ok: false as const, reason: "not_found" as const };
    }
    if (session.status === "marked") {
      return { ok: false as const, reason: "already_marked" as const };
    }
    const items = await tx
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
    // Every word the Sheet names, read inside the transaction with the
    // review as it stands: by id where the link exists, by the snapshot text
    // within the user's rows where it does not.
    const wordIds = [...targets.notKnownIds, ...targets.knownIds];
    const wordTexts = [...targets.notKnownTexts, ...targets.knownTexts];
    const words =
      wordIds.length + wordTexts.length === 0
        ? []
        : await tx
            .select({
              id: shengzi.id,
              text: shengzi.text,
              state: shengzi.state,
              knownAt: shengzi.knownAt,
              reviewLevel: shengzi.reviewLevel,
              nextReviewAt: shengzi.nextReviewAt,
            })
            .from(shengzi)
            .where(
              and(
                eq(shengzi.userId, user.id),
                or(
                  wordIds.length > 0 ? inArray(shengzi.id, wordIds) : undefined,
                  wordTexts.length > 0 ? inArray(shengzi.text, wordTexts) : undefined,
                ),
              ),
            );
    const byId = new Map(words.map((word) => [word.id, word]));
    const byText = new Map<string, typeof words>();
    for (const word of words) {
      byText.set(word.text, [...(byText.get(word.text) ?? []), word]);
    }

    // Words with the same outcome share one statement. knownAt is written
    // only where it changes, so the words that pass a review — each with its
    // own day — still share one. A word named twice on one Sheet (an item
    // with its id, another with its text) is written once, as its tapped
    // item says — a word the child got wrong is 未會.
    const groups = new Map<string, { ids: string[]; write: ReviewWrite }>();
    const planned = new Set<string>();
    const plan = (word: (typeof words)[number], tapped: boolean) => {
      if (planned.has(word.id)) return;
      planned.add(word.id);
      const next = nextReviewState(word, tapped, now, session.kind);
      // A 已會 word that passes nothing here (a copy Sheet, or not due) is
      // left as it is — not even its updatedAt moves.
      if (next === word) return;
      const knownAtChanges =
        (word.knownAt?.getTime() ?? null) !== (next.knownAt?.getTime() ?? null);
      const write: ReviewWrite = {
        state: next.state,
        reviewLevel: next.reviewLevel,
        nextReviewAt: next.nextReviewAt,
        ...(knownAtChanges ? { knownAt: next.knownAt } : {}),
      };
      const key = JSON.stringify([
        write.state,
        write.reviewLevel,
        write.nextReviewAt?.getTime() ?? null,
        write.knownAt?.getTime() ?? null,
      ]);
      const group = groups.get(key);
      if (group) {
        group.ids.push(word.id);
      } else {
        groups.set(key, { ids: [word.id], write });
      }
    };
    for (const id of targets.notKnownIds) {
      const word = byId.get(id);
      if (word) plan(word, true);
    }
    for (const text of targets.notKnownTexts) {
      for (const word of byText.get(text) ?? []) plan(word, true);
    }
    for (const id of targets.knownIds) {
      const word = byId.get(id);
      if (word) plan(word, false);
    }
    for (const text of targets.knownTexts) {
      for (const word of byText.get(text) ?? []) plan(word, false);
    }
    for (const group of groups.values()) {
      await tx
        .update(shengzi)
        .set({ ...group.write, updatedAt: now })
        .where(and(eq(shengzi.userId, user.id), inArray(shengzi.id, group.ids)));
    }
    await tx
      .update(sheets)
      .set({ status: "marked", markedAt: now })
      .where(ownedRow(sheets, input.sessionId, user.id));
    return {
      ok: true as const,
      // Every item lands in exactly one bucket (the seam's own test pins it),
      // so all four lengths count the Sheet — the text buckets alone would
      // read 0/0 on every Sheet made after the fix (review finding).
      notKnown: targets.notKnownIds.length + targets.notKnownTexts.length,
      known: targets.knownIds.length + targets.knownTexts.length,
    };
  });
  if (!outcome.ok) {
    return outcome;
  }
  revalidatePath("/marking");
  revalidatePath("/list");
  revalidatePath("/print");
  return outcome;
}
