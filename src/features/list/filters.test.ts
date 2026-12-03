import { describe, expect, it } from "vitest";

import { isGradeCode } from "./constants";
import { filterHref, filterRows, resolveFilters, type ListFilters } from "./filters";

// Seam: URL searchParams → validated filters (slice 05). Invalid or missing
// values fall back to 全部; never an error page.
describe("resolveFilters", () => {
  it("defaults to 全部 for both groups when nothing is given", () => {
    expect(resolveFilters({})).toEqual({ grade: "all", state: "all" });
  });

  it("accepts valid grade and state codes", () => {
    expect(resolveFilters({ grade: "p3", state: "not_known" })).toEqual({
      grade: "p3",
      state: "not_known",
    });
  });

  it("falls back to 全部 on unknown codes", () => {
    expect(resolveFilters({ grade: "p9", state: "mastered" })).toEqual({
      grade: "all",
      state: "all",
    });
  });

  it("reads the first value when a param repeats, tolerates arrays", () => {
    expect(resolveFilters({ grade: ["p2", "p5"] })).toEqual({ grade: "p2", state: "all" });
  });

  // Phase 8 issue 01: 我的年級 is the default only when the grade param is
  // absent or invalid — an explicit 全部 must still win.
  it("falls back to 我的年級 when the grade param is absent", () => {
    expect(resolveFilters({}, "p3")).toEqual({ grade: "p3", state: "all" });
    expect(resolveFilters({ state: "known" }, "p5")).toEqual({
      grade: "p5",
      state: "known",
    });
  });

  it("keeps an explicit 全部 over 我的年級", () => {
    expect(resolveFilters({ grade: "all" }, "p3")).toEqual({
      grade: "all",
      state: "all",
    });
  });

  it("ignores an invalid param in favor of 我的年級, and a null default means 全部", () => {
    expect(resolveFilters({ grade: "p9" }, "p2")).toEqual({
      grade: "p2",
      state: "all",
    });
    expect(resolveFilters({}, null)).toEqual({ grade: "all", state: "all" });
  });
});

describe("filterHref", () => {
  const filters: ListFilters = { grade: "all", state: "all" };

  it("stays a bare /list when nothing is set", () => {
    expect(filterHref(filters, "grade", "p3")).toBe("/list?grade=p3");
    expect(filterHref({ grade: "p3", state: "all" }, "grade", "all")).toBe("/list");
  });

  it("pins an explicit 全部 into the URL when a default exists", () => {
    expect(
      filterHref({ grade: "p3", state: "all" }, "grade", "all", { pinAll: true }),
    ).toBe("/list?grade=all");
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
