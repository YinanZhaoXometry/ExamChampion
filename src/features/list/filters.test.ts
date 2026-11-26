import { describe, expect, it } from "vitest";

import { isGradeCode } from "./constants";
import { filterRows, resolveFilters, type ListFilters } from "./filters";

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
