import { describe, expect, it } from "vitest";

import { PAGES_PER_SHEET_BLOCKS, layoutSheet } from "./layout";

// Seam: sheet pagination (slice 03) — ten blocks per A4 page, 2 columns × 5
// rows, order preserved, overflow pages in order.
const item = (n: number) => ({ id: String(n), text: `字${n}`, pinyin: `pīn${n}` });

describe("layoutSheet", () => {
  it("keeps ten blocks per page in two columns of five", () => {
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

  it("preserves item order across pages", () => {
    const pages = layoutSheet(Array.from({ length: 21 }, (_, i) => item(i + 1)));
    const all = pages.flatMap((page) => page.blocks.map((b) => b.text));
    expect(all).toEqual(Array.from({ length: 21 }, (_, i) => `字${i + 1}`));
  });
});
