import { describe, expect, it } from "vitest";

import {
  blockHeightMm,
  blockWidthMm,
  copyPerPage,
  layoutRecall,
  layoutSheet,
} from "./layout";

// Seam: sheet pagination (slice 03). 抄寫 pages by a count (phase 8 issue
// 03); 默寫 packs by width and height (phase 12 issue 01 — the owner,
// 2026-12-06: the words stood too far apart). The paper: A4 portrait, 14mm
// drawn by each page, so 182 × 269mm of content.
const item = (n: number, text = `字${n}`) => ({ id: String(n), text, pinyin: `pīn${n}` });

/** n 生字詞 of `chars` characters each. */
const words = (n: number, chars: number, from = 1) =>
  Array.from({ length: n }, (_, i) => item(from + i, "字".repeat(chars)));

const texts = (page: { rows: { blocks: { text: string }[] }[] }) =>
  page.rows.map((row) => row.blocks.map((b) => b.text).join(" "));

describe("copyPerPage", () => {
  it("shrinks a 抄寫 page as the practice rows grow (2 columns each)", () => {
    expect(copyPerPage(1)).toBe(12);
    expect(copyPerPage(2)).toBe(8);
    expect(copyPerPage(3)).toBe(6);
    expect(copyPerPage(4)).toBe(4);
    expect(copyPerPage(5)).toBe(4);
  });
});

describe("layoutSheet (抄寫)", () => {
  it("returns no pages for an empty batch", () => {
    expect(layoutSheet([], 8)).toEqual([]);
  });

  it("flows overflow items to the next page, in order", () => {
    const pages = layoutSheet(Array.from({ length: 9 }, (_, i) => item(i + 1)), copyPerPage(2));
    expect(pages).toHaveLength(2);
    expect(pages[0].blocks).toHaveLength(8);
    expect(pages[1].pageNumber).toBe(2);
    expect(pages[1].blocks.map((b) => b.text)).toEqual(["字9"]);
  });

  it("preserves item order across pages", () => {
    const pages = layoutSheet(Array.from({ length: 21 }, (_, i) => item(i + 1)), 10);
    const all = pages.flatMap((page) => page.blocks.map((b) => b.text));
    expect(all).toEqual(Array.from({ length: 21 }, (_, i) => `字${i + 1}`));
  });
});

describe("a 默寫 block's size", () => {
  it("is as wide as its characters: a 14mm box each, 2mm apart", () => {
    expect(blockWidthMm(1)).toBe(14);
    expect(blockWidthMm(2)).toBe(30);
    expect(blockWidthMm(4)).toBe(62);
    expect(blockWidthMm(11)).toBe(174);
  });

  it("is one hint slot, one pinyin line and the boxes", () => {
    // 6 + 5 + 14
    expect(blockHeightMm(1)).toBe(25);
    expect(blockHeightMm(2)).toBe(25);
    expect(blockHeightMm(11)).toBe(25);
  });

  it("grows a line only past the page's width: 11 boxes to a line", () => {
    // 6 + 5 + 2 × 14 + 2
    expect(blockHeightMm(12)).toBe(41);
    // 6 + 5 + 3 × 14 + 2 × 2
    expect(blockHeightMm(23)).toBe(57);
  });
});

describe("layoutRecall", () => {
  it("returns no pages for an empty batch", () => {
    expect(layoutRecall([])).toEqual([]);
  });

  it("runs the words side by side and wraps: five two-character words to a row", () => {
    const [page] = layoutRecall(words(15, 2));
    const line = "字字 字字 字字 字字 字字";
    expect(texts(page)).toEqual([line, line, line]);
  });

  it("fits nine single characters to a row, three three-character words, two four-character ones", () => {
    expect(texts(layoutRecall(words(10, 1))[0])).toEqual([
      "字 字 字 字 字 字 字 字 字",
      "字",
    ]);
    expect(texts(layoutRecall(words(4, 3))[0])).toEqual(["字字字 字字字 字字字", "字字字"]);
    expect(texts(layoutRecall(words(3, 4))[0])).toEqual(["字字字字 字字字字", "字字字字"]);
  });

  it("carries the blocks' own objects", () => {
    const withHint = words(2, 2).map((word, i) => ({ ...word, hint: `h${i}` }));
    const [page] = layoutRecall(withHint);
    expect(page.rows[0].blocks.map((b) => b.hint)).toEqual(["h0", "h1"]);
  });

  it("holds nine rows to a page and starts a new one for the tenth", () => {
    // 9 × 25 + 8 × 4 = 257mm of the 269; a tenth row would need 286mm.
    const nine = layoutRecall(words(45, 2));
    expect(nine).toHaveLength(1);
    expect(nine[0].rows).toHaveLength(9);

    const ten = layoutRecall(words(46, 2));
    expect(ten).toHaveLength(2);
    expect(ten[1].pageNumber).toBe(2);
    expect(texts(ten[1])).toEqual(["字字"]);
  });

  it("keeps the order across rows and pages", () => {
    const pages = layoutRecall(Array.from({ length: 30 }, (_, i) => item(i + 1)));
    const all = pages.flatMap((page) => page.rows.flatMap((row) => row.blocks.map((b) => b.text)));
    expect(all).toEqual(Array.from({ length: 30 }, (_, i) => `字${i + 1}`));
  });

  it("fills the gap a shorter word fits in", () => {
    // 62 + 6 + 62 + 6 + 14 + 6 + 14 = 170mm: both single characters join the
    // two four-character words; a third would need 190mm.
    const mixed = [item(1, "春夏秋冬"), item(2, "東南西北"), item(3, "天"), item(4, "地"), item(5, "玄")];
    expect(texts(layoutRecall(mixed)[0])).toEqual(["春夏秋冬 東南西北 天 地", "玄"]);
  });

  it("gives a word wider than the page a row of its own", () => {
    const wide = item(1, "字".repeat(12));
    const [page] = layoutRecall([item(2, "春夏"), wide, item(3, "秋冬")]);
    expect(texts(page)).toEqual(["春夏", "字".repeat(12), "秋冬"]);
  });

  it("counts a two-line row by its height", () => {
    const wide = item(99, "字".repeat(12));
    // 7 rows (199mm) + 4 + 41 = 244mm: it fits under seven rows.
    expect(layoutRecall([...words(35, 2), wide])).toHaveLength(1);
    // 8 rows (228mm) + 4 + 41 = 273mm: it goes to the next page.
    const pages = layoutRecall([...words(40, 2), wide]);
    expect(pages).toHaveLength(2);
    expect(texts(pages[1])).toEqual(["字".repeat(12)]);
  });
});
