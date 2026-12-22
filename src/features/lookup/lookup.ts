import { toTraditional } from "@/features/list/traditional";

import { LOOKUP_MAX_CHARS } from "./constants";

/**
 * Pure lookup logic for 查字 (phase 13 issue 02; the owner, 2026-12-22:
 * 「你可以输入一个或者多个文字，点击查询。它会依次查询，把查询到的结果
 * 依次列在下面」): the test seam. The typed text becomes the characters to
 * show, in the order typed; database reads and writes stay in the server
 * actions that call these.
 */

/**
 * One Han ideograph: the unified blocks only — Extension A, the main block,
 * the compatibility block and the supplementary planes. The radicals and
 * Kangxi (U+2E80–U+2FDF), 〇 and the Suzhou digits are symbols, not
 * characters to write, so a lookup skips them. Read by code point, so a
 * character outside the Basic Plane (𠮷) is one character.
 */
export function isHan(char: string): boolean {
  if (Array.from(char).length !== 1) return false;
  const code = char.codePointAt(0);
  if (code === undefined) return false;
  return (
    (code >= 0x3400 && code <= 0x4dbf) ||
    (code >= 0x4e00 && code <= 0x9fff) ||
    (code >= 0xf900 && code <= 0xfaff) ||
    (code >= 0x20000 && code <= 0x323af)
  );
}

export type ParsedLookup =
  | { ok: true; chars: string[]; skipped: string[] }
  | { ok: false; reason: "empty" | "too_many" };

/**
 * The characters a lookup shows, in the order typed: a character typed twice
 * shows once, at its first place. What is not a character — letters, digits,
 * punctuation, symbols — is skipped and named once each; spaces separate and
 * are not named. Nothing Chinese is `empty`; past LOOKUP_MAX_CHARS distinct
 * characters is `too_many`.
 *
 * The typed text is Traditional first (phase 14, RULE-8; the owner: 「即使我
 * 查字的时候输入的是简体，但最终查询到的应该是对应的繁体字」): converted
 * whole, as words, before it is split — 头发 shows 頭 and 髮 — so a character
 * typed in either script shows one cell, in its Traditional form.
 */
export function parseLookup(raw: string): ParsedLookup {
  const chars: string[] = [];
  const skipped: string[] = [];
  for (const char of Array.from(toTraditional(raw))) {
    if (/\s/.test(char)) continue;
    if (isHan(char)) {
      if (!chars.includes(char)) chars.push(char);
    } else if (!skipped.includes(char)) {
      skipped.push(char);
    }
  }
  if (chars.length === 0) {
    return { ok: false, reason: "empty" };
  }
  if (chars.length > LOOKUP_MAX_CHARS) {
    return { ok: false, reason: "too_many" };
  }
  return { ok: true, chars, skipped };
}

/**
 * Which of the looked-up characters the List does not have yet, in the
 * lookup's order — the ones an add inserts. A character the List has, in
 * whatever state, is left alone.
 */
export function newCharacters(chars: string[], existingTexts: string[]): string[] {
  const existing = new Set(existingTexts);
  return chars.filter((char) => !existing.has(char));
}
