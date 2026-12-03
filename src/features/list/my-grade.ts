import { GRADE_CODES, type GradeCode } from "./constants";

/**
 * 我的年級 → 生字詞年級 (phase 8 issue 01): user_settings.grade keeps
 * math-champion's Hong Kong codes P1–S6 (settings FR-6), while the 生字詞
 * ledger is primary school only (p1–p6, glossary 年級). A secondary grade or
 * an unset one names no 生字詞 grade, so the List falls back to showing all
 * of them instead of an empty screen.
 */
export function vocabGradeFor(
  settingsGrade: string | null | undefined,
): GradeCode | null {
  if (typeof settingsGrade !== "string") return null;
  const code = settingsGrade.toLowerCase();
  return GRADE_CODES.includes(code as GradeCode) ? (code as GradeCode) : null;
}
