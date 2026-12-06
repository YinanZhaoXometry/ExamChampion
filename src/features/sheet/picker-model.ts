import { GRADES, gradeLabel } from "@/features/list/constants";

import type { SheetKind } from "./constants";

/** A 生字詞 as the picker lists it: the 生字詞's id, its text and its 年級. */
export type PickerRow = {
  id: string;
  text: string;
  grade: string;
};

export type PickerSection = {
  grade: string;
  label: string;
  rows: PickerRow[];
};

/**
 * The picker's groups of 未會 words (phase 8 issue 01): every 年級 in school
 * order with 我的年級 pinned to the top, each holding its rows in the order
 * they came — the List's (school grade order, then oldest first). An empty
 * 年級 is still a section: the picker says 已全部掌握 there.
 */
export function pickerSections(rows: PickerRow[], myGrade: string | null): PickerSection[] {
  const ordered = myGrade
    ? [myGrade, ...GRADES.map((g) => g.code).filter((code) => code !== myGrade)]
    : GRADES.map((g) => g.code);
  return ordered.map((code) => ({
    grade: code,
    label: gradeLabel(code),
    rows: rows.filter((row) => row.grade === code),
  }));
}

/** The 未會 words in the order the picker shows them. */
export function pickerRowOrder(rows: PickerRow[], myGrade: string | null): PickerRow[] {
  return pickerSections(rows, myGrade).flatMap((section) => section.rows);
}

/**
 * 一鍵選字 (phase 12 issue 03; the owner, 2026-12-06: 「需要支持一键选择多个
 * 生字，比如15个，这个数量可以设置并且记忆在用户的个人设置中」): what the one
 * button ticks — the first `count` 未會 words in the picker's order (the
 * saved count, `user_settings.sheet_pick_count`), and on a 默寫 Sheet the
 * words due for review before them, as that Sheet always carries them. With
 * fewer 未會 words than `count` it takes them all. [ASSUMPTION: the coach's —
 * offered on a 抄寫 Sheet too, and it replaces whatever 未會 words were
 * ticked rather than adding to them.]
 */
export function quickPickedIds({
  rows,
  dueRows,
  myGrade,
  kind,
  count,
}: {
  /** The 未會 words, in the List's order. */
  rows: PickerRow[];
  /** 已會 words whose review is due: 待複習 on a 默寫 Sheet. */
  dueRows: PickerRow[];
  myGrade: string | null;
  kind: SheetKind;
  count: number;
}): string[] {
  const due = kind === "recall" ? dueRows.map((row) => row.id) : [];
  return [...due, ...pickerRowOrder(rows, myGrade).slice(0, Math.max(0, count)).map((row) => row.id)];
}
