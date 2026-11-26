import { describe, expect, it } from "vitest";

import { resolveFilters } from "./filters";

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
