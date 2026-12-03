import { describe, expect, it } from "vitest";

import { isGradeCode } from "./constants";
import { filterHref, filterRows, resolveFilters, type ListFilters } from "./filters";

// Seam: URL searchParams → validated filters (slice 05; phase 10: the grade
// left the URL — it is 我的年級, and only 狀態 is read). Invalid or missing
// values fall back to 全部; never an error page.
describe("resolveFilters", () => {
  it("defaults to 全部 for the state when nothing is given", () => {
    expect(resolveFilters({})).toEqual({ grade: "all", state: "all" });
  });

  it("accepts a valid state code and falls back on an unknown one", () => {
    expect(resolveFilters({ state: "not_known" })).toEqual({
      grade: "all",
      state: "not_known",
    });
    expect(resolveFilters({ state: "mastered" })).toEqual({
      grade: "all",
      state: "all",
    });
  });

  it("reads the first value when a param repeats, tolerates arrays", () => {
    expect(resolveFilters({ state: ["known", "not_known"] })).toEqual({
      grade: "all",
      state: "known",
    });
  });

  // Phase 10: 我的年級 is the List's grade, ?grade= means nothing anymore —
  // a stale link must not resurrect the filter.
  it("takes the grade from 我的年級 and ignores a ?grade= the URL still carries", () => {
    expect(resolveFilters({}, "p3")).toEqual({ grade: "p3", state: "all" });
    expect(resolveFilters({ state: "known" }, "p5")).toEqual({
      grade: "p5",
      state: "known",
    });
    expect(resolveFilters({ grade: "p2" }, "p3")).toEqual({
      grade: "p3",
      state: "all",
    });
    expect(resolveFilters({ grade: "all" }, "p3")).toEqual({
      grade: "p3",
      state: "all",
    });
    expect(resolveFilters({}, null)).toEqual({ grade: "all", state: "all" });
  });
});

describe("filterHref", () => {
  const filters: ListFilters = { grade: "all", state: "all" };

  it("stays a bare /list for 全部, writes the state otherwise", () => {
    expect(filterHref(filters, "all")).toBe("/list");
    expect(filterHref({ grade: "p3", state: "all" }, "known")).toBe(
      "/list?state=known",
    );
    expect(filterHref({ grade: "p3", state: "known" }, "all")).toBe("/list");
  });
});

describe("isGradeCode", () => {
  it("accepts the six codes and rejects everything else", () => {
    for (const code of ["p1", "p2", "p3", "p4", "p5", "p6"]) {
      expect(isGradeCode(code)).toBe(true);
    }
    expect(isGradeCode("p7")).toBe(false);
    expect(isGradeCode("小三")).toBe(false);
    expect(isGradeCode("")).toBe(false);
  });
});

describe("filterRows", () => {
  const rows = [
    { id: "1", text: "聰明", grade: "p3", state: "not_known" },
    { id: "2", text: "友誼", grade: "p3", state: "known" },
    { id: "3", text: "誠實", grade: "p5", state: "not_known" },
  ];

  it("keeps everything on 全部/全部", () => {
    const filters: ListFilters = { grade: "all", state: "all" };
    expect(filterRows(rows, filters)).toHaveLength(3);
  });

  it("filters by grade, by state, and by both together", () => {
    expect(
      filterRows(rows, { grade: "p3", state: "all" }).map((r) => r.text),
    ).toEqual(["聰明", "友誼"]);
    expect(
      filterRows(rows, { grade: "all", state: "known" }).map((r) => r.text),
    ).toEqual(["友誼"]);
    expect(
      filterRows(rows, { grade: "p3", state: "known" }).map((r) => r.text),
    ).toEqual(["友誼"]);
  });
});
