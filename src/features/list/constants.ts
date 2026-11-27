/**
 * The one place the 年級 set and the state labels are defined (issue 07
 * consolidates here first if anything else needs them). DB codes are English
 * (math-champion convention); labels are the Traditional Chinese UI strings.
 */

/** A 生字詞's hint is at most this many characters (phase 4; UX default). */
export const HINT_MAX_LENGTH = 20;

/** What every write path says when a hint runs past the cap. */
export const HINT_TOO_LONG_MESSAGE = `提示最多 ${HINT_MAX_LENGTH} 個字`;

export const GRADES = [
  { code: "p1", label: "小一" },
  { code: "p2", label: "小二" },
  { code: "p3", label: "小三" },
  { code: "p4", label: "小四" },
  { code: "p5", label: "小五" },
  { code: "p6", label: "小六" },
] as const;

export type GradeCode = (typeof GRADES)[number]["code"];

export const GRADE_CODES = GRADES.map((g) => g.code);

/** The child is in 小三 now; the entry dialogs open on their grade (2026-11-26). */
export const DEFAULT_GRADE: GradeCode = GRADES[2].code;

export function isGradeCode(value: string): value is GradeCode {
  return GRADE_CODES.includes(value as GradeCode);
}

export function gradeLabel(code: string): string {
  return GRADES.find((g) => g.code === code)?.label ?? code;
}

export const STATES = [
  { code: "not_known", label: "未會" },
  { code: "known", label: "已會" },
] as const;

export type StateCode = (typeof STATES)[number]["code"];

export function stateLabel(code: string): string {
  return STATES.find((s) => s.code === code)?.label ?? code;
}
