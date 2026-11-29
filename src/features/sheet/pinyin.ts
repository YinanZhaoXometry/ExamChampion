import { pinyin } from "pinyin-pro";

import { GRADE_CODES, type GradeCode } from "@/features/list/constants";

/**
 * The pinyin wrapper (FR-5): tone-marked pinyin per 生字詞. pinyin-pro passes
 * what it has no reading for through unchanged — a rare character, a letter,
 * a digit — which would make an asked character its own "pinyin" and put it
 * on a recall Sheet (RULE-4). Every character of the 生字詞 itself is dropped
 * from the reading; a 生字詞 with no reading at all gets an empty pinyin.
 */
export function pinyinFor(text: string): string {
  if (text.length === 0) return "";
  const own = new Set(Array.from(text));
  const reading = Array.from(pinyin(text, { toneSandhi: true }))
    .filter((char) => !own.has(char))
    .join("");
  return reading.replace(/\s+/g, " ").trim();
}

export type SessionPlanItem = {
  index: string;
  shengziId: string;
  text: string;
  grade: GradeCode;
};

/**
 * Session planning (picker → server action): intersect the picked ids with
 * the rows that are still not_known, order by grade then text, number 1..n.
 * The 生字詞's id travels onto the item, so marking and the hint reach it
 * even if its text is edited later (fix/marking-after-text-edit).
 */
export function planSession(
  pickedIds: string[],
  notKnownRows: { id: string; text: string; grade: string; state: string }[],
): { items: SessionPlanItem[] } {
  const picked = new Set(pickedIds);
  const items = notKnownRows
    .filter(
      (row) =>
        picked.has(row.id) &&
        row.state === "not_known" &&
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
