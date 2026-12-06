"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { ownedRow, type NotFound } from "@/db/owned";
import { UNAUTHORIZED, requireUser, type Refused } from "@/features/auth/session";
import { shengzi } from "@/features/list/schema";
import { isGradeCode, type GradeCode } from "./constants";
import {
  INITIAL_STATE,
  planBatchInsert,
  validateEditEntry,
  validateHint,
  validateSingleEntry,
} from "./entries";
import { reviewAfterNotKnown } from "./review";

export type AddSingleResult =
  | { ok: true }
  | Refused
  | { ok: false; reason: "empty" | "duplicate" | "invalid_grade" | "hint_too_long" };

export type AddBatchResult =
  | { ok: true; added: number; skipped: number }
  | Refused
  | { ok: false; reason: "invalid_grade" };

export type EditResult =
  | { ok: true }
  | Refused
  | NotFound
  | { ok: false; reason: "empty" | "duplicate" | "invalid_grade" | "hint_too_long" };

/*
 * Every action here is the signed-in user's own (stage-2 PRD FR-14, RULE-5):
 * each reads the session first, then reads and writes this user's 生字詞 and
 * nobody else's. A duplicate is a duplicate within this user's List.
 */

/**
 * Server action for ＋ 新增生字詞 (stage-1 slice 02; phase 4 issue 03 adds
 * the hint): the only write path for one 生字詞 outside the Sheet preview.
 * Validation is the pure
 * seam (entries.ts); the insert sets no state explicitly — RULE-3 defaults
 * it to not_known. The hint is optional and saved with the 生字詞.
 */
export async function addShengzi(
  input: { text: string; grade: string; hint: string },
): Promise<AddSingleResult> {
  const user = await requireUser();
  if (!user) return UNAUTHORIZED;
  if (!isGradeCode(input.grade)) {
    return { ok: false, reason: "invalid_grade" };
  }
  const grade: GradeCode = input.grade;

  const hint = validateHint(input.hint);
  if (!hint.ok) {
    return hint;
  }
  const existing = await db
    .select({ text: shengzi.text })
    .from(shengzi)
    .where(eq(shengzi.userId, user.id));
  const result = validateSingleEntry(
    input.text,
    existing.map((row) => row.text),
  );
  if (!result.ok) {
    return result;
  }

  try {
    await db.insert(shengzi).values({
      userId: user.id,
      text: result.text,
      grade,
      state: INITIAL_STATE,
      hint: hint.hint,
    });
  } catch (error) {
    // A concurrent insert may win the race past the read above; the unique
    // index on the user and the text is the final arbiter, and the user
    // sees the duplicate message.
    if (isUniqueViolation(error)) {
      return { ok: false, reason: "duplicate" };
    }
    throw error;
  }
  revalidatePath("/list");
  return { ok: true };
}

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "23505"
  );
}

/**
 * Server action for 📋 批量貼上 (slice 03): partition via the pure seam,
 * insert the new tokens, report counts. A batch never spans grades.
 */
export async function addShengziBatch(
  input: { raw: string; grade: string },
): Promise<AddBatchResult> {
  const user = await requireUser();
  if (!user) return UNAUTHORIZED;
  if (!isGradeCode(input.grade)) {
    return { ok: false, reason: "invalid_grade" };
  }
  const grade: GradeCode = input.grade;

  const existing = await db
    .select({ text: shengzi.text })
    .from(shengzi)
    .where(eq(shengzi.userId, user.id));
  const plan = planBatchInsert(
    input.raw,
    existing.map((row) => row.text),
  );
  if (plan.toInsert.length > 0) {
    await db.insert(shengzi).values(
      plan.toInsert.map((text) => ({
        userId: user.id,
        text,
        grade,
        state: INITIAL_STATE,
      })),
    );
  }
  revalidatePath("/list");
  return { ok: true, added: plan.toInsert.length, skipped: plan.skipped.length };
}

/**
 * Server action for the row's 編輯 action (stage-1 slice 06; phase 4 issue 03
 * adds the hint): validateEditEntry excludes the row's own text from the
 * duplicate check; a grade change is how a 生字詞 moves between years — never
 * a re-entry. A blank 提示 clears the hint; a changed text clears a reading
 * the owner corrected (phase 11). Another user's id is not found.
 */
export async function updateShengzi(input: {
  id: string;
  text: string;
  grade: string;
  hint: string;
}): Promise<EditResult> {
  const user = await requireUser();
  if (!user) return UNAUTHORIZED;
  if (!isGradeCode(input.grade)) {
    return { ok: false, reason: "invalid_grade" };
  }
  const grade: GradeCode = input.grade;

  const hint = validateHint(input.hint);
  if (!hint.ok) {
    return hint;
  }
  const rows = await db
    .select({ id: shengzi.id, text: shengzi.text })
    .from(shengzi)
    .where(eq(shengzi.userId, user.id));
  const result = validateEditEntry(input.id, input.text, rows);
  if (!result.ok) {
    return result;
  }
  // A reading the owner corrected (phase 11) belongs to the text it was read
  // for: a re-worded 生字詞 goes back to the derived reading.
  const reworded = rows.some(
    (row) => row.id === input.id && row.text !== result.text,
  );

  const updated = await db
    .update(shengzi)
    .set({
      text: result.text,
      grade,
      hint: hint.hint,
      ...(reworded ? { pinyin: "" } : {}),
      updatedAt: new Date(),
    })
    .where(ownedRow(shengzi, input.id, user.id))
    .returning({ id: shengzi.id });
  if (updated.length === 0) {
    return { ok: false, reason: "not_found" };
  }
  revalidatePath("/list");
  return { ok: true };
}

/**
 * Server action for the row's 刪除 action (slice 06): hard delete, no undo.
 * Another user's id is not found and deletes nothing.
 */
export async function removeShengzi(
  id: string,
): Promise<{ ok: true } | Refused | NotFound> {
  const user = await requireUser();
  if (!user) return UNAUTHORIZED;
  const removed = await db
    .delete(shengzi)
    .where(ownedRow(shengzi, id, user.id))
    .returning({ id: shengzi.id });
  if (removed.length === 0) {
    return { ok: false, reason: "not_found" };
  }
  revalidatePath("/list");
  return { ok: true };
}

/**
 * Server action for the row's 標回未會 (phase 11): a 已會 word the child got
 * wrong at school goes back to 未會, and its review schedule is cleared with
 * it — the word joins the next Sheet like any other 未會 word. The way back
 * is marking it 已會 again on a Sheet. Another user's id is not found.
 */
export async function markNotKnown(
  id: string,
): Promise<{ ok: true } | Refused | NotFound> {
  const user = await requireUser();
  if (!user) return UNAUTHORIZED;
  const updated = await db
    .update(shengzi)
    .set({ ...reviewAfterNotKnown(), updatedAt: new Date() })
    .where(ownedRow(shengzi, id, user.id))
    .returning({ id: shengzi.id });
  if (updated.length === 0) {
    return { ok: false, reason: "not_found" };
  }
  // The picker (/print) offers 未會 words: one set back joins it now.
  revalidatePath("/list");
  revalidatePath("/print");
  return { ok: true };
}
