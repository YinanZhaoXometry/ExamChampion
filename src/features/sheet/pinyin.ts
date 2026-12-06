import { pinyin } from "pinyin-pro";

import {
  GRADE_CODES,
  type GradeCode,
  type StateCode,
} from "@/features/list/constants";
import { isDueForReview } from "@/features/list/review";

import type { SheetKind } from "./constants";

/**
 * Per-character pinyin (phase 8 issue 02): one syllable per character of the
 * 生字詞, aligned by position — the model row prints each syllable above its
 * own box. pinyin-pro passes what it has no reading for through unchanged —
 * a rare character, a letter, a digit — which would make an asked character
 * its own "pinyin" and put it on a recall Sheet (RULE-4); such a position
 * gets the empty syllable instead. A text whose readings do not line up
 * one-to-one (never seen from pinyin-pro, but not promised) reads as no
 * syllables at all rather than misaligned ones.
 */
export function pinyinSyllablesFor(text: string): string[] {
  const chars = Array.from(text);
  if (chars.length === 0) return [];
  const readings = pinyin(text, { toneSandhi: true, type: "array" });
  if (!Array.isArray(readings) || readings.length !== chars.length) {
    return chars.map(() => "");
  }
  return chars.map((char, i) => {
    const reading = String(readings[i]).trim();
    return reading.split(/\s+/).includes(char) ? "" : reading.replace(/\s+/g, "");
  });
}

/**
 * The pinyin wrapper (FR-5): tone-marked pinyin per 生字詞, one syllable per
 * readable character, space-joined — the stored snapshot's format.
 */
export function pinyinFor(text: string): string {
  return pinyinSyllablesFor(text)
    .filter(Boolean)
    .join(" ");
}

/**
 * The stored line split for the boxes (phase 8 issue 02): the snapshot is one
 * owner-editable string; the model row wants one syllable per box. Only a
 * line whose syllables line up one-to-one with the characters splits —
 * anything else (an owner's edit that does not, an unreadable character
 * dropped at creation) prints as the whole line above the row instead,
 * never a misaligned box.
 */
export function syllablesForLine(line: string, charCount: number): string[] | null {
  const parts = line.trim().split(/\s+/).filter(Boolean);
  return parts.length === charCount ? parts : null;
}

export type SessionPlanItem = {
  index: string;
  shengziId: string;
  text: string;
  grade: GradeCode;
};

/** What planSession reads on a 生字詞: a subset of its row. */
export type PlanRow = {
  id: string;
  text: string;
  grade: string;
  state: StateCode;
  nextReviewAt: Date | null;
};

/**
 * Session planning (picker → server action): take the picked ids this Sheet's
 * kind may have — a 未會 word on either kind; a 已會 word only on a 默寫
 * Sheet, and only once its review is due (phase 11; decided here on the
 * server, so a stale picker cannot put one on out of turn) — order by grade
 * then text, number 1..n. The 生字詞's id travels onto the item, so marking
 * and the hint reach it even if its text is edited later
 * (fix/marking-after-text-edit).
 */
export function planSession(
  pickedIds: string[],
  rows: PlanRow[],
  sheet: { kind: SheetKind; now: Date },
): { items: SessionPlanItem[] } {
  const picked = new Set(pickedIds);
  const items = rows
    .filter(
      (row) =>
        picked.has(row.id) &&
        (row.state === "not_known" ||
          (sheet.kind === "recall" && isDueForReview(row, sheet.now))) &&
        GRADE_CODES.includes(row.grade as GradeCode),
    )
    .sort(
      (a, b) =>
        GRADE_CODES.indexOf(a.grade as GradeCode) -
          GRADE_CODES.indexOf(b.grade as GradeCode) ||
        a.text.localeCompare(b.text, "zh-Hant"),
    )
    .map((row, i) => ({
      index: String(i + 1),
      shengziId: row.id,
      text: row.text,
      grade: row.grade as GradeCode,
    }));
  return { items };
}
