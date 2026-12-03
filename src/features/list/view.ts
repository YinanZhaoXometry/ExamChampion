import { GRADES, type GradeCode } from "./constants";

/**
 * View logic for the List screen: rows in, sections out. Sections come in
 * school order so empty grades render their 暫無生字詞 states; counts
 * reflect whatever rows were handed in, which lets the page pass filtered
 * rows without changing this function. Whatever a row carries beyond this
 * shape (a hint) groups with it. Phase 10 (owner, 2026-12-03): the page
 * hands in just 我的年級 when it is set, so the List shows that grade's
 * one section; the default stays all six.
 */
export type ShengziRow = {
  id: string;
  text: string;
  grade: string;
  state: string;
};

export type GradeSection<T extends ShengziRow = ShengziRow> = {
  grade: GradeCode;
  label: string;
  count: number;
  rows: T[];
};

export function groupByGrade<T extends ShengziRow>(
  rows: T[],
  grades: readonly { code: GradeCode; label: string }[] = GRADES,
): GradeSection<T>[] {
  return grades.map((grade) => {
    const gradeRows = rows.filter((row) => row.grade === grade.code);
    return {
      grade: grade.code,
      label: grade.label,
      count: gradeRows.length,
      rows: gradeRows,
    };
  });
}
