import { GRADE_CODES, GRADES, STATES, type GradeCode } from "./constants";
import type { StateCode } from "./constants";

/**
 * URL searchParams → validated filters (slice 05). Unknown or missing values
 * fall back to 全部 instead of erroring — a wrong link must still render the
 * whole List (EXPERIENCE.md IA).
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
 * URL searchParams → validated filters (slice 05). Unknown or missing values
 * fall back to 全部 instead of erroring — a wrong link must still render the
 * whole List (EXPERIENCE.md IA). Phase 8 issue 01: a missing grade falls
 * back to 我的年級 first, so the List opens on the student's grade; an
 * explicit `?grade=all` still wins, so 全部 stays reachable once a default
 * exists (its pill then links `?grade=all`).
 */
export function resolveFilters(
  params: RawParams,
  defaultGrade?: GradeCode | null,
): ListFilters {
  const rawGrade = firstValue(params.grade);
  const rawState = firstValue(params.state);
  return {
    grade: GRADE_CODES.includes(rawGrade as GradeCode)
      ? (rawGrade as GradeCode)
      : rawGrade === "all"
        ? "all"
        : (defaultGrade ?? "all"),
    state: STATES.some((s) => s.code === rawState)
      ? (rawState as StateCode)
      : "all",
  };
}

/** The pill groups the filter row renders, in IA order. */
export const FILTER_GROUPS = [
  {
    key: "grade" as const,
    label: "年級",
    options: [{ code: "all", label: "全部" }, ...GRADES.map((g) => ({ code: g.code, label: g.label }))],
  },
  {
    key: "state" as const,
    label: "狀態",
    options: [{ code: "all", label: "全部" }, ...STATES.map((s) => ({ code: s.code, label: s.label }))],
  },
];

/**
 * The href a pill links to. `pinAll` (phase 8 issue 01): with 我的年級 set,
 * the 全部 pill writes `?grade=all` into the URL — a bare `/list` would
 * re-apply the default and 全部 could never be reached.
 */
export function filterHref(
  filters: ListFilters,
  key: "grade" | "state",
  code: string,
  opts?: { pinAll?: boolean },
): string {
  const next = { ...filters, [key]: code };
  const params = new URLSearchParams();
  if (next.grade !== "all" || opts?.pinAll) params.set("grade", next.grade);
  if (next.state !== "all") params.set("state", next.state);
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
