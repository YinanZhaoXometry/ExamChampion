import { describe, expect, it } from "vitest";

import { PAGES_PER_SHEET_BLOCKS, layoutSheet, perPageFor } from "./layout";

// Seam: sheet pagination (slice 03) — order preserved, overflow pages in
// order; perPageFor (phase 8 issue 03) sets how many blocks fit an A4 page
// for the sheet's kind and 每字寫幾遍.
const item = (n: number) => ({ id: String(n), text: `字${n}`, pinyin: `pīn${n}` });

describe("perPageFor", () => {
  it("keeps the stage-1 ten for a 默寫 Sheet", () => {
    expect(perPageFor("recall", 1)).toBe(10);
  });

  it("shrinks a 抄寫 page as the practice rows grow (2 columns each)", () => {
    expect(perPageFor("copy", 1)).toBe(12);
    expect(perPageFor("copy", 2)).toBe(8);
    expect(perPageFor("copy", 3)).toBe(6);
    expect(perPageFor("copy", 4)).toBe(4);
    expect(perPageFor("copy", 5)).toBe(4);
  });
});

describe("layoutSheet", () => {
  it("keeps ten blocks per page in two columns of five by default", () => {
    expect(PAGES_PER_SHEET_BLOCKS).toEqual({ perPage: 10, columns: 2, rows: 5 });
  });

  it("returns no pages for an empty batch", () => {
    expect(layoutSheet([])).toEqual([]);
  });

  it("fits ten items on page one", () => {
    const pages = layoutSheet(Array.from({ length: 10 }, (_, i) => item(i + 1)));
    expect(pages).toHaveLength(1);
    expect(pages[0].pageNumber).toBe(1);
    expect(pages[0].blocks.map((b) => b.text)).toEqual(
      Array.from({ length: 10 }, (_, i) => `字${i + 1}`),
    );
  });

  it("flows overflow items to the next page", () => {
    const pages = layoutSheet(Array.from({ length: 13 }, (_, i) => item(i + 1)));
    expect(pages).toHaveLength(2);
    expect(pages[0].blocks).toHaveLength(10);
    expect(pages[1].pageNumber).toBe(2);
    expect(pages[1].blocks.map((b) => b.text)).toEqual(["字11", "字12", "字13"]);
  });

  it("paginates by the given per-page count", () => {
    const pages = layoutSheet(
      Array.from({ length: 9 }, (_, i) => item(i + 1)),
      perPageFor("copy", 2),
    );
    expect(pages).toHaveLength(2);
    expect(pages[0].blocks).toHaveLength(8);
    expect(pages[1].blocks.map((b) => b.text)).toEqual(["字9"]);
  });

  it("preserves item order across pages", () => {
    const pages = layoutSheet(Array.from({ length: 21 }, (_, i) => item(i + 1)));
    const all = pages.flatMap((page) => page.blocks.map((b) => b.text));
    expect(all).toEqual(Array.from({ length: 21 }, (_, i) => `字${i + 1}`));
  });
});
