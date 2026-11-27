import { describe, expect, it } from "vitest";

import { PAGES_PER_SHEET_BLOCKS, layoutSheet } from "./layout";

// Trivial runner test for the sheet domain (issue 01); layoutSheet gets its
// own cycles in slice 03.
describe("sheet constants", () => {
  it("lays ten blocks per A4 page in two columns of five", () => {
    expect(PAGES_PER_SHEET_BLOCKS).toEqual({ perPage: 10, columns: 2, rows: 5 });
  });

  it("layoutSheet is imported (wired)", () => {
    expect(typeof layoutSheet).toBe("function");
  });
});
