import { HINT_MAX_LENGTH, type StateCode } from "./constants";
import { toTraditional } from "./traditional";
import { parseTokens } from "./tokens";

/**
 * Pure entry logic for the List (the spec's test seam): validation and
 * parsing live here, database writes stay in the server actions that call
 * these. 生字詞 is unique by trimmed text across the whole List (grilling
 * decision 2026-11-27); a freshly created entry is always not_known (RULE-3).
 *
 * Every text and hint goes through toTraditional first (phase 14, RULE-8):
 * Simplified typed in is Traditional stored, and a duplicate is decided on
 * the Traditional text. Server side only — the converter's dictionaries are
 * not for the browser (parseTokens, which the client reads, is in tokens.ts).
 */

export type SingleEntryResult =
  | { ok: true; text: string }
  | { ok: false; reason: "empty" | "duplicate" };

export function validateSingleEntry(
  raw: string,
  existingTexts: string[],
): SingleEntryResult {
  const text = toTraditional(raw).trim();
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

export type HintResult =
  | { ok: true; hint: string }
  | { ok: false; reason: "hint_too_long" };

/**
 * Hint validation (stage-2 PRD FR-10): a hint is optional — empty clears
 * it — and is trimmed. Its length counts characters, not UTF-16 units; the
 * cap itself is a constant beside the 年級 set.
 */
export function validateHint(raw: string): HintResult {
  const hint = toTraditional(raw).trim();
  if (Array.from(hint).length > HINT_MAX_LENGTH) {
    return { ok: false, reason: "hint_too_long" };
  }
  return { ok: true, hint };
}

export type EditEntryResult =
  | { ok: true; text: string }
  | { ok: false; reason: "empty" | "duplicate" };

/**
 * Edit validation (slice 06): same rules as creation, except the row's own
 * current text never counts as its own duplicate — matched by id, so it also
 * works for rows that were just re-added under a new id.
 */
export function validateEditEntry(
  id: string,
  raw: string,
  rows: { id: string; text: string }[],
): EditEntryResult {
  const text = toTraditional(raw).trim();
  if (text.length === 0) {
    return { ok: false, reason: "empty" };
  }
  const otherTexts = rows.filter((row) => row.id !== id).map((row) => row.text);
  if (otherTexts.includes(text)) {
    return { ok: false, reason: "duplicate" };
  }
  return { ok: true, text };
}

export type BatchPlan = { toInsert: string[]; skipped: string[] };

/**
 * Partition a pasted block for insertion (slice 03): tokens already in the
 * List are skipped, duplicates inside the batch are collapsed to their first
 * occurrence, and new tokens keep their original order. Each token is
 * converted on its own (phase 14), so a Traditional word pasted beside a
 * Simplified one is left as it was; the skipped names are the Traditional.
 */
export function planBatchInsert(raw: string, existingTexts: string[]): BatchPlan {
  const existing = new Set(existingTexts);
  const seen = new Set<string>();
  const toInsert: string[] = [];
  const skipped: string[] = [];
  for (const typed of parseTokens(raw)) {
    const token = toTraditional(typed);
    if (seen.has(token) || existing.has(token)) {
      skipped.push(token);
      continue;
    }
    seen.add(token);
    toInsert.push(token);
  }
  return { toInsert, skipped };
}
