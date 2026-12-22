import { describe, expect, it } from "vitest";

import { COPY_ROWS, GRID_COLS, RECALL_ROWS } from "./constants";
import {
  colsFor,
  gridCells,
  layoutCopyNotebook,
  layoutRecallNotebook,
  linesFor,
  type NotebookPage,
  type Placement,
} from "./layout";

// Seam: sheet pagination (phase 15, the 方格本; the owner, 2026-12-22). Both
// kinds place their 生字詞 on one lattice — 13 squares to a square-row, a
// 默寫 word one square-row tall, a 抄寫 block its model row plus 每字寫幾遍
// rows — kept whole, one blank square between two, wrapping to the next row
// or band, a new page when it no longer fits. The paper: A4 portrait, 14mm
// drawn by each page, so 182 × 269mm of body: 13 × 14 squares on a 抄寫
// page, 13 × 10 on a 默寫 page.
const item = (n: number, text = `字${n}`) => ({ id: String(n), text, pinyin: `pīn${n}` });

/** n 生字詞 of `chars` characters each. */
const words = (n: number, chars: number, from = 1) =>
  Array.from({ length: n }, (_, i) => item(from + i, "字".repeat(chars)));

const rowsOf = (page: NotebookPage<{ id: string; text: string; pinyin: string }>) =>
  page.placements.map((p) => [p.row, p.col, p.lines] as const);

const textsOf = <T extends { id: string; text: string; pinyin: string }>(page: NotebookPage<T>) =>
  page.placements.map((p) => p.item.text);

describe("the lattice's numbers", () => {
  it("13 squares to a row, 14 square-rows on a 抄寫 page, 10 on a 默寫 page", () => {
    expect(GRID_COLS).toBe(13);
    expect(COPY_ROWS).toBe(14);
    expect(RECALL_ROWS).toBe(10);
  });

  it("a write wraps past the row and is capped by it", () => {
    expect(linesFor(13)).toBe(1);
    expect(linesFor(14)).toBe(2);
    expect(linesFor(50)).toBe(4);
    expect(colsFor(1)).toBe(1);
    expect(colsFor(14)).toBe(13);
    expect(colsFor(0)).toBe(1);
  });
});

describe("layoutRecallNotebook", () => {
  it("returns no pages for an empty batch", () => {
    expect(layoutRecallNotebook([])).toEqual([]);
  });

  it("runs four two-character words to a square-row (one blank square between two)", () => {
    // 4 × 2 + 3 = 11 of the 13 squares; a fifth word would need 14.
    const [page] = layoutRecallNotebook(words(9, 2));
    expect(rowsOf(page)).toEqual([
      [0, 0, 1],
      [0, 3, 1],
      [0, 6, 1],
      [0, 9, 1],
      [1, 0, 1],
      [1, 3, 1],
      [1, 6, 1],
      [1, 9, 1],
      [2, 0, 1],
    ]);
  });

  it("fits seven single characters to a square-row, three three-character words, two four-character ones", () => {
    expect(rowsOf(layoutRecallNotebook(words(10, 1))[0]).slice(6, 8)).toEqual([
      [0, 12, 1],
      [1, 0, 1],
    ]);
    expect(rowsOf(layoutRecallNotebook(words(4, 3))[0])).toEqual([
      [0, 0, 1],
      [0, 4, 1],
      [0, 8, 1],
      [1, 0, 1],
    ]);
    expect(rowsOf(layoutRecallNotebook(words(5, 4))[0]).slice(0, 3)).toEqual([
      [0, 0, 1],
      [0, 5, 1],
      [1, 0, 1],
    ]);
  });

  it("fills the gap a shorter word fits in", () => {
    // 4 + 1 + 4 + 1 + 1 + 1 + 1 = 13: the row closes full.
    const mixed = [item(1, "春夏秋冬"), item(2, "東南西北"), item(3, "天"), item(4, "地"), item(5, "玄")];
    const [page] = layoutRecallNotebook(mixed);
    expect(rowsOf(page)).toEqual([
      [0, 0, 1],
      [0, 5, 1],
      [0, 10, 1],
      [0, 12, 1],
      [1, 0, 1],
    ]);
  });

  it("gives a word wider than the row the rows it wraps into, and the next word starts under it", () => {
    const wide = item(2, "字".repeat(14));
    const [page] = layoutRecallNotebook([item(1, "春夏"), wide, item(3, "秋冬")]);
    expect(rowsOf(page)).toEqual([
      [0, 0, 1],
      [1, 0, 2],
      [3, 0, 1],
    ]);
  });

  it("holds ten square-rows to a page and starts a new one for the eleventh", () => {
    const forty = layoutRecallNotebook(words(40, 2));
    expect(forty).toHaveLength(1);
    expect(forty[0].placements).toHaveLength(40);

    const fortyOne = layoutRecallNotebook(words(41, 2));
    expect(fortyOne).toHaveLength(2);
    expect(fortyOne[1].pageNumber).toBe(2);
    expect(textsOf(fortyOne[1])).toEqual(["字字"]);
  });

  it("keeps a word whole: it never splits across pages", () => {
    // Nine square-rows used; a two-line word does not fit the tenth.
    const pages = layoutRecallNotebook([...words(36, 2), item(99, "字".repeat(14))]);
    expect(pages).toHaveLength(2);
    expect(textsOf(pages[1])).toEqual(["字".repeat(14)]);
  });

  it("keeps the order across rows and pages", () => {
    const pages = layoutRecallNotebook(Array.from({ length: 30 }, (_, i) => item(i + 1)));
    const all = pages.flatMap((page) => page.placements.map((p) => p.item.text));
    expect(all).toEqual(Array.from({ length: 30 }, (_, i) => `字${i + 1}`));
  });

  it("carries the blocks' own objects", () => {
    const withHint = words(2, 2).map((word, i) => ({ ...word, hint: `h${i}` }));
    const [page] = layoutRecallNotebook(withHint);
    expect(page.placements.map((p) => p.item.hint)).toEqual(["h0", "h1"]);
  });
});

describe("layoutCopyNotebook", () => {
  it("returns no pages for an empty batch", () => {
    expect(layoutCopyNotebook([], 2)).toEqual([]);
  });

  it("runs four two-character blocks to a band, three bands of them to a page at two repetitions", () => {
    // A block is three square-rows tall (model + two practice rows), so a
    // page of 14 square-rows holds four bands — sixteen blocks.
    const sixteen = layoutCopyNotebook(words(16, 2), 2);
    expect(sixteen).toHaveLength(1);
    expect(rowsOf(sixteen[0]).slice(0, 5)).toEqual([
      [0, 0, 1],
      [0, 3, 1],
      [0, 6, 1],
      [0, 9, 1],
      [3, 0, 1],
    ]);

    const seventeen = layoutCopyNotebook(words(17, 2), 2);
    expect(seventeen).toHaveLength(2);
    expect(textsOf(seventeen[1])).toEqual(["字字"]);
  });

  it("holds the page's square-rows by the repetitions", () => {
    // One repetition: blocks two square-rows tall — seven bands, 28 blocks.
    expect(layoutCopyNotebook(words(29, 2), 1)).toHaveLength(2);
    expect(layoutCopyNotebook(words(28, 2), 1)[0].placements).toHaveLength(28);
    // Five repetitions: blocks six tall — two bands, 8 blocks (the eight a
    // page held in stage 1's columns).
    expect(layoutCopyNotebook(words(9, 2), 5)).toHaveLength(2);
    expect(layoutCopyNotebook(words(8, 2), 5)[0].placements).toHaveLength(8);
  });

  it("starts the next band under the band's tallest block", () => {
    // A fifteen-character word wraps into two lines — six square-rows at two
    // repetitions; the two-character blocks after it go under all six.
    const wide = item(1, "字".repeat(15));
    const [page] = layoutCopyNotebook([wide, ...words(5, 2)], 2);
    expect(rowsOf(page)).toEqual([
      [0, 0, 2],
      [6, 0, 1],
      [6, 3, 1],
      [6, 6, 1],
      [6, 9, 1],
      [9, 0, 1],
    ]);
  });
});

describe("gridCells", () => {
  const at = (matrix: ReturnType<typeof gridCells>, row: number, col: number) => matrix[row][col];

  it("rules the whole page blank", () => {
    const matrix = gridCells([], RECALL_ROWS);
    expect(matrix).toHaveLength(RECALL_ROWS);
    expect(matrix.every((row) => row.length === GRID_COLS && row.every((cell) => cell === null))).toBe(true);
  });

  it("places a word's squares with its first marked", () => {
    const [page] = layoutRecallNotebook([item(1, "春夏")]);
    const matrix = gridCells(page.placements, RECALL_ROWS);
    expect(at(matrix, 0, 0)).toEqual({ itemId: "1", charIndex: 0, isFirst: true, isModel: true });
    expect(at(matrix, 0, 1)).toEqual({ itemId: "1", charIndex: 1, isFirst: false, isModel: true });
    expect(at(matrix, 0, 2)).toBeNull();
    expect(at(matrix, 1, 0)).toBeNull();
  });

  it("marks a 抄寫 block's model row and leaves its practice rows to copy", () => {
    const [page] = layoutCopyNotebook([item(1, "春")], 2);
    const matrix = gridCells(page.placements, COPY_ROWS);
    expect(at(matrix, 0, 0)).toEqual({ itemId: "1", charIndex: 0, isFirst: true, isModel: true });
    expect(at(matrix, 1, 0)).toEqual({ itemId: "1", charIndex: 0, isFirst: false, isModel: false });
    expect(at(matrix, 2, 0)).toEqual({ itemId: "1", charIndex: 0, isFirst: false, isModel: false });
  });

  it("leaves the wrap remainder of a wide word blank", () => {
    const [page] = layoutRecallNotebook([item(1, "字".repeat(14))]);
    const matrix = gridCells(page.placements, RECALL_ROWS);
    expect(at(matrix, 0, 12)?.charIndex).toBe(12);
    expect(at(matrix, 1, 0)?.charIndex).toBe(13);
    expect(at(matrix, 1, 1)).toBeNull();
  });

  it("never puts two squares in one place", () => {
    const copyPages = layoutCopyNotebook([item(1, "字".repeat(15)), ...words(12, 2)], 2);
    const recallPages = layoutRecallNotebook([...words(20, 3), item(99, "字".repeat(20))]);
    // A write that landed on a square already written would overwrite it, so
    // each page's filled count is its placements' writes' count only when no
    // square is shared.
    const writes = (placements: Placement<{ id: string; text: string; pinyin: string }>[]) =>
      placements.reduce((sum, p) => {
        const chars = Math.max(1, Array.from(p.item.text).length);
        const lineCols = colsFor(chars);
        for (let blockRow = 0; blockRow < p.blockRows; blockRow++) {
          const lineIndex = blockRow % p.lines;
          sum += Math.min(lineCols, Math.max(0, chars - lineIndex * lineCols));
        }
        return sum;
      }, 0);

    for (const page of copyPages) {
      expect(gridCells(page.placements, COPY_ROWS).flat().filter(Boolean)).toHaveLength(writes(page.placements));
    }
    for (const page of recallPages) {
      expect(gridCells(page.placements, RECALL_ROWS).flat().filter(Boolean)).toHaveLength(writes(page.placements));
    }
  });
});
