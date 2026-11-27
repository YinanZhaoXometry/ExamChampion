"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";

import { db } from "@/db";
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
  | { ok: false; reason: "empty" | "duplicate" | "invalid_grade" | "hint_too_long" };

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
  if (!(await requireUser())) return UNAUTHORIZED;
  if (!isGradeCode(input.grade)) {
    return { ok: false, reason: "invalid_grade" };
  }
  const grade: GradeCode = input.grade;

  const hint = validateHint(input.hint);
  if (!hint.ok) {
    return hint;
  }
  const existing = await db.select({ text: shengzi.text }).from(shengzi);
  const result = validateSingleEntry(
    input.text,
    existing.map((row) => row.text),
  );
  if (!result.ok) {
    return result;
  }

  try {
    await db.insert(shengzi).values({
      text: result.text,
      grade,
      state: INITIAL_STATE,
      hint: hint.hint,
    });
  } catch (error) {
    // A concurrent insert may win the race past the read above; the unique
    // index is the final arbiter, and the user sees the duplicate message.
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
  if (!(await requireUser())) return UNAUTHORIZED;
  if (!isGradeCode(input.grade)) {
    return { ok: false, reason: "invalid_grade" };
  }
  const grade: GradeCode = input.grade;

  const existing = await db.select({ text: shengzi.text }).from(shengzi);
  const plan = planBatchInsert(
    input.raw,
    existing.map((row) => row.text),
  );
  if (plan.toInsert.length > 0) {
    await db.insert(shengzi).values(
      plan.toInsert.map((text) => ({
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
 * a re-entry. A blank 提示 clears the hint.
 */
export async function updateShengzi(input: {
  id: string;
  text: string;
  grade: string;
  hint: string;
}): Promise<EditResult> {
  if (!(await requireUser())) return UNAUTHORIZED;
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
    .from(shengzi);
  const result = validateEditEntry(input.id, input.text, rows);
  if (!result.ok) {
    return result;
  }

  await db
    .update(shengzi)
    .set({
      text: result.text,
      grade,
      hint: hint.hint,
      updatedAt: new Date(),
    })
    .where(eq(shengzi.id, input.id));
  revalidatePath("/list");
  return { ok: true };
}

/** Server action for the row's 刪除 action (slice 06): hard delete, no undo. */
export async function removeShengzi(
  id: string,
): Promise<{ ok: true } | Refused> {
  if (!(await requireUser())) return UNAUTHORIZED;
  await db.delete(shengzi).where(eq(shengzi.id, id));
  revalidatePath("/list");
  return { ok: true };
}
