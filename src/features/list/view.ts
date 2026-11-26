import { GRADES, type GradeCode } from "./constants";

/**
 * View logic for the List screen: rows in, sections out. Sections are always
 * the six grades in school order (EXPERIENCE.md IA) so empty grades render
 * their 暫無生字詞 state; counts reflect whatever rows were handed in, which
 * lets slice 05 pass filtered rows without changing this function.
 */
export type ShengziRow = {
  id: string;
  text: string;
  grade: string;
  state: string;
};

export type GradeSection = {
  grade: GradeCode;
  label: string;
  count: number;
  rows: ShengziRow[];
};

export function groupByGrade(rows: ShengziRow[]): GradeSection[] {
  return GRADES.map((grade) => {
    const gradeRows = rows.filter((row) => row.grade === grade.code);
    return {
      grade: grade.code,
      label: grade.label,
      count: gradeRows.length,
      rows: gradeRows,
    };
  });
}
