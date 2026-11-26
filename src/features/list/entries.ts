import type { StateCode } from "./constants";

/**
 * Pure entry logic for the List (the spec's test seam): validation and
 * parsing live here, database writes stay in the server actions that call
 * these. 生字詞 is unique by trimmed text across the whole List (grilling
 * decision 2026-11-27); a freshly created entry is always not_known (RULE-3).
 */

export type SingleEntryResult =
  | { ok: true; text: string }
  | { ok: false; reason: "empty" | "duplicate" };

export function validateSingleEntry(
  raw: string,
  existingTexts: string[],
): SingleEntryResult {
  const text = raw.trim();
  if (text.length === 0) {
    return { ok: false, reason: "empty" };
  }
  if (existingTexts.includes(text)) {
    return { ok: false, reason: "duplicate" };
  }
  return { ok: true, text };
}

/** Creation never sets the state: RULE-3 defaults it to not_known. */
export const INITIAL_STATE: StateCode = "not_known";
