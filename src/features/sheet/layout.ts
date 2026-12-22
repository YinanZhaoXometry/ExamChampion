import { COPY_ROWS, GRID_COLS, RECALL_ROWS } from "./constants";

/**
 * The sheet pagination seam (spec, Testing Decisions), one notebook for both
 * kinds (phase 15; the owner, 2026-12-22: 「所有最终列印的纸应该是基于语文的
 * 方格本来的，即A4纸张的主体部分被画上了语文本子的方格」). Each page is the
 * page of a 方格本: a lattice of GRID_COLS squares per square-row, a pinyin
 * band above every square, and — on a 默寫 Sheet — the hint area above the
 * band. The unused squares stay gridded and blank, as a 本子's page does.
 *
 * A 抄寫 block (phase 8's model row and 每字寫幾遍 rows) is kept whole and
 * runs side by side with the next, one blank square between two. A 默寫 word
 * (phase 12's packed words) is kept whole the same way. Both wrap to the next
 * band or square-row, and a page is full when the next band no longer fits
 * the page's square-rows. Stage 1's two columns (superseded by the order of
 * 2026-12-22) and phase 12's word and row gaps are gone: the squares are
 * contiguous, the way the notebook rules them.
 *
 * Both are laid out on the paper the constants name — A4 portrait with the
 * margin each page draws itself — and the screen preview renders the same
 * numbers in millimetres, so it shows the paper.
 */

export type SheetItem = { id: string; text: string; pinyin: string };

/** A 生字詞 (or 抄寫 block) placed on the lattice. */
export type Placement<T> = {
  item: T;
  /** The square-row the placement starts on, 0-based. */
  row: number;
  /** The square the placement starts on, 0-based. */
  col: number;
  /** Square-rows one write of the word wraps into. */
  lines: number;
  /** Square-rows the whole placement spans (a 抄寫 block writes it 每字寫幾遍+1 times). */
  blockRows: number;
};

export type NotebookPage<T> = {
  pageNumber: number;
  placements: Placement<T>[];
};

/** Square-rows one write of a word wraps into on the lattice. */
export function linesFor(charCount: number): number {
  return Math.ceil(charCount / GRID_COLS);
}

/** Squares one line of a word takes: the row holds no more than GRID_COLS. */
export function colsFor(charCount: number): number {
  return Math.min(Math.max(1, charCount), GRID_COLS);
}

/**
 * A 默寫 Sheet's pages: the words run side by side in the order they were
 * made — the next word joins the row one blank square after the last while
 * it fits, and otherwise starts the next square-row — and a page is full
 * when the next word no longer fits under the rows already placed. Whatever
 * a block carries beyond the SheetItem shape (a hint, a 生字詞 id) pages
 * with it.
 */
export function layoutRecallNotebook<T extends SheetItem>(
  items: T[],
  rows: number = RECALL_ROWS,
): NotebookPage<T>[] {
  const pages: NotebookPage<T>[] = [];
  let placements: Placement<T>[] = [];
  let row = 0;
  let col = 0;
  // The square-rows the word on this row spans: a word wider than the row
  // wraps, and the next word starts under all of it.
  let deepLines = 1;

  for (const item of items) {
    const chars = Math.max(1, Array.from(item.text).length);
    const lines = linesFor(chars);
    const cols = colsFor(chars);
    // One blank square between two words of a row; a new row never opens
    // with one.
    let next = col > 0 ? col + 1 : 0;
    if (next + cols > GRID_COLS) {
      row += deepLines;
      next = 0;
      deepLines = 1;
    }
    if (row + lines > rows) {
      pages.push({ pageNumber: pages.length + 1, placements });
      placements = [];
      row = 0;
      next = 0;
      deepLines = 1;
    }
    placements.push({ item, row, col: next, lines, blockRows: lines });
    col = next + cols;
    deepLines = lines;
  }
  if (placements.length > 0) {
    pages.push({ pageNumber: pages.length + 1, placements });
  }
  return pages;
}

/**
 * A 抄寫 Sheet's pages: the blocks (one model row of the word, then its
 * 每字寫幾遍 empty rows — phase 8) run side by side the way 默寫's words do,
 * and a band closes when the next block no longer fits its width. A band's
 * height is its tallest block — taller ones stand deeper into the band — so
 * the next band starts under the deepest. A page is full when the next band
 * no longer fits the page's square-rows. A block taller than a whole page
 * (a very long word at five repetitions) overflows it, as stage 1's blocks
 * did; no real 生字詞 makes one.
 */
export function layoutCopyNotebook<T extends SheetItem>(
  items: T[],
  repetitions: number,
  rows: number = COPY_ROWS,
): NotebookPage<T>[] {
  const pages: NotebookPage<T>[] = [];
  let placements: Placement<T>[] = [];
  // The band being filled: its first square-row and its tallest block.
  let bandTop = 0;
  let bandHeight = 0;
  let col = 0;

  for (const item of items) {
    const chars = Math.max(1, Array.from(item.text).length);
    const lines = linesFor(chars);
    const cols = colsFor(chars);
    const blockRows = (repetitions + 1) * lines;
    // One blank square between two blocks of a band; a new band never opens
    // with one.
    let next = col > 0 ? col + 1 : 0;
    if (next + cols > GRID_COLS) {
      bandTop += bandHeight;
      bandHeight = 0;
      next = 0;
    }
    if (bandTop + Math.max(bandHeight, blockRows) > rows) {
      pages.push({ pageNumber: pages.length + 1, placements });
      placements = [];
      bandTop = 0;
      bandHeight = 0;
      next = 0;
    }
    placements.push({ item, row: bandTop, col: next, lines, blockRows });
    col = next + cols;
    bandHeight = Math.max(bandHeight, blockRows);
  }
  if (placements.length > 0) {
    pages.push({ pageNumber: pages.length + 1, placements });
  }
  return pages;
}

/** One square of the lattice: whose word it belongs to and what it holds. */
export type GridCell = {
  itemId: string;
  /** The character of the 生字詞 this square carries, 0-based. */
  charIndex: number;
  /** The word's first square — where a 默寫 hint prints above. */
  isFirst: boolean;
  /** A 抄寫 model square (the character prints inside); a 默寫 square is never one. */
  isModel: boolean;
};

/**
 * A page's full lattice (phase 15): the placements' squares into their
 * positions, every square the words leave blank — so the paper renders one
 * grid in row-major order and the unused squares stay ruled. A 抄寫 block's
 * row `n` is write `⌊n / lines⌋` (0 = the model row) and its line
 * `n mod lines`; a character past the word's length (the wrap remainder) is
 * left blank.
 */
export function gridCells<T extends SheetItem>(
  placements: Placement<T>[],
  rows: number,
): (GridCell | null)[][] {
  const matrix: (GridCell | null)[][] = Array.from({ length: rows }, () =>
    Array.from({ length: GRID_COLS }, () => null),
  );
  for (const placement of placements) {
    const chars = Math.max(1, Array.from(placement.item.text).length);
    const lineCols = colsFor(chars);
    for (let blockRow = 0; blockRow < placement.blockRows; blockRow++) {
      const write = Math.floor(blockRow / placement.lines);
      const lineIndex = blockRow % placement.lines;
      for (let blockCol = 0; blockCol < lineCols; blockCol++) {
        const charIndex = lineIndex * lineCols + blockCol;
        if (charIndex >= chars) break;
        matrix[placement.row + blockRow][placement.col + blockCol] = {
          itemId: placement.item.id,
          charIndex,
          isFirst: blockRow === 0 && blockCol === 0,
          isModel: write === 0,
        };
      }
    }
  }
  return matrix;
}
