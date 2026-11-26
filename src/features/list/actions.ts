"use server";

import { revalidatePath } from "next/cache";

import { db } from "@/db";
import { shengzi } from "@/features/list/schema";
import { GRADE_CODES, type GradeCode } from "./constants";
import { INITIAL_STATE, planBatchInsert, validateSingleEntry } from "./entries";

export type AddSingleResult =
  | { ok: true }
  | { ok: false; reason: "empty" | "duplicate" | "invalid_grade" };

export type AddBatchResult =
  | { ok: true; added: number; skipped: number }
  | { ok: false; reason: "invalid_grade" };

/**
 * Server action for ＋ 新增生字詞 (slice 02): the only write path for a
 * single entry. Validation is the pure seam (entries.ts); the insert sets no
 * state explicitly — RULE-3 defaults it to not_known.
 */
export async function addShengzi(
  input: { text: string; grade: string },
): Promise<AddSingleResult> {
  if (!GRADE_CODES.includes(input.grade as GradeCode)) {
    return { ok: false, reason: "invalid_grade" };
  }

  const existing = await db.select({ text: shengzi.text }).from(shengzi);
  const result = validateSingleEntry(
    input.text,
    existing.map((row) => row.text),
  );
  if (!result.ok) {
    return result;
  }

  await db.insert(shengzi).values({
    text: result.text,
    grade: input.grade as GradeCode,
    state: INITIAL_STATE,
  });
  revalidatePath("/list");
  return { ok: true };
}

/**
 * Server action for 📋 批量貼上 (slice 03): partition via the pure seam,
 * insert the new tokens, report counts. A batch never spans grades.
 */
export async function addShengziBatch(
  input: { raw: string; grade: string },
): Promise<AddBatchResult> {
  if (!GRADE_CODES.includes(input.grade as GradeCode)) {
    return { ok: false, reason: "invalid_grade" };
  }

  const existing = await db.select({ text: shengzi.text }).from(shengzi);
  const plan = planBatchInsert(
    input.raw,
    existing.map((row) => row.text),
  );
  if (plan.toInsert.length > 0) {
    await db.insert(shengzi).values(
      plan.toInsert.map((text) => ({
        text,
        grade: input.grade as GradeCode,
        state: INITIAL_STATE,
      })),
    );
  }
  revalidatePath("/list");
  return { ok: true, added: plan.toInsert.length, skipped: plan.skipped.length };
}
