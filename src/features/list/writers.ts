import { db } from "@/db";

import { type GradeCode } from "./constants";
import { INITIAL_STATE } from "./entries";
import { shengzi } from "./schema";

/**
 * Rows straight into the List (phase 13 issue 02), for a caller that has
 * already decided the texts: 查字 files the characters it looked up, as
 * 生字詞 of their own, 未會 (RULE-3's default). Not a server action — the
 * session and the validation are the caller's (features/lookup/actions.ts);
 * the List keeps the write to its own table here. A text the List has by
 * now — a concurrent add won the race — is passed over, not an error; the
 * texts that landed come back.
 */
export async function insertShengziRows(
  userId: string,
  texts: string[],
  grade: GradeCode,
): Promise<string[]> {
  if (texts.length === 0) return [];
  const inserted = await db
    .insert(shengzi)
    .values(
      texts.map((text) => ({
        userId,
        text,
        grade,
        state: INITIAL_STATE,
      })),
    )
    .onConflictDoNothing({ target: [shengzi.userId, shengzi.text] })
    .returning({ text: shengzi.text });
  return inserted.map((row) => row.text);
}
