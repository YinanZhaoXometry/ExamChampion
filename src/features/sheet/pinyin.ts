import { pinyin } from "pinyin-pro";

import { GRADE_CODES, type GradeCode } from "@/features/list/constants";

/** The pinyin wrapper (FR-5): tone-marked pinyin per 生字詞. */
export function pinyinFor(text: string): string {
  if (text.length === 0) return "";
  return pinyin(text, { toneSandhi: true });
}

export type SessionPlanItem = { index: string; text: string; grade: GradeCode };

/**
 * Session planning (picker → server action): intersect the picked ids with
 * the rows that are still not_known, order by grade then text, number 1..n.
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
      text: row.text,
      grade: row.grade as GradeCode,
    }));
  return { items };
}
