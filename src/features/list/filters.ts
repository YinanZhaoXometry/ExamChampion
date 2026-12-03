import { STATES, type GradeCode } from "./constants";
import type { StateCode } from "./constants";

/**
 * The List's filters. Slice 05 had grade and state both in the URL; phase
 * 10 (owner, 2026-12-03: 「不需要一个按照年级筛选的东西」) took the grade
 * out of the URL — it is 我的年級, user information set in 設定, and the
 * List follows it. Only the 狀態 row still reads the URL.
 */
export type ListFilters = {
  grade: "all" | GradeCode;
  state: "all" | StateCode;
};

type RawParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/**
 * URL searchParams → validated filters. The state falls back to 全部 on an
 * unknown or missing value instead of erroring — a wrong link must still
 * render the List (EXPERIENCE.md IA). The grade is never read from the URL:
 * it is 我的年級 when that names a primary grade, else 全部.
 */
export function resolveFilters(
  params: RawParams,
  myGrade?: GradeCode | null,
): ListFilters {
  const rawState = firstValue(params.state);
  return {
    grade: myGrade ?? "all",
    state: STATES.some((s) => s.code === rawState)
      ? (rawState as StateCode)
      : "all",
  };
}

/** The pill group the filter row renders (phase 10: 狀態 alone). */
export const FILTER_GROUPS = [
  {
    key: "state" as const,
    label: "狀態",
    options: [{ code: "all", label: "全部" }, ...STATES.map((s) => ({ code: s.code, label: s.label }))],
  },
];

/**
 * The href a 狀態 pill links to: the chosen state, or a bare /list for 全部.
 * A `?grade=` a stale link still carries is simply not written back — the
 * grade is not a filter anymore.
 */
export function filterHref(filters: ListFilters, code: string): string {
  const params = new URLSearchParams();
  if (code !== "all") params.set("state", code);
  const query = params.toString();
  return query.length > 0 ? `/list?${query}` : "/list";
}

/** The tested filtering predicate for the List rows (review: Feature Envy —
 * this lives beside resolveFilters, not in the page). */
export function filterRows<T extends { grade: string; state: string }>(
  rows: T[],
  filters: ListFilters,
): T[] {
  return rows.filter(
    (row) =>
      (filters.grade === "all" || row.grade === filters.grade) &&
      (filters.state === "all" || row.state === filters.state),
  );
}
