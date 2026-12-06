import {
  BOX_GAP_MM,
  BOX_MM,
  HINT_SLOT_MM,
  PAGE_HEIGHT_MM,
  PAGE_MARGIN_MM,
  PAGE_WIDTH_MM,
  PINYIN_LINE_MM,
  ROW_GAP_MM,
  WORD_GAP_MM,
} from "./constants";

/**
 * The sheet pagination seam (spec, Testing Decisions), one way per kind.
 *
 * A 抄寫 page is counted (phase 8 issue 03): its block is the pinyin line,
 * a model row and 每字寫幾遍 practice rows, in two columns, so a count of
 * blocks says when the page is full.
 *
 * A 默寫 page is packed (phase 12 issue 01). Its block is one line of boxes
 * as wide as its characters, so the words run side by side and wrap like
 * text, and a page is full when its rows no longer fit the height. Stage 1
 * laid ten blocks out as two columns × five rows, and a block that phase 8
 * shrank to one line kept that grid: each 生字詞 alone in a cell half a page
 * wide (the owner, 2026-12-06: 「每个字之间间隔太大」).
 *
 * Both are laid out on the paper the constants name — A4 portrait with the
 * margin each page draws itself — and the screen preview renders the same
 * numbers in millimetres, so it shows the paper.
 */

/** What a page holds between its margins. */
const PAGE_CONTENT_WIDTH_MM = PAGE_WIDTH_MM - 2 * PAGE_MARGIN_MM;
const PAGE_CONTENT_HEIGHT_MM = PAGE_HEIGHT_MM - 2 * PAGE_MARGIN_MM;

/* ── 抄寫 ──────────────────────────────────────────────────────────── */

/** The page's own furniture (the section's breathing room at the top). */
const COPY_PAGE_HEADER_MM = 14;

/** The gap between two blocks in a column. */
const COPY_BLOCK_GAP_MM = 4;

const COPY_COLUMNS = 2;

/**
 * Blocks per A4 page on a 抄寫 Sheet (phase 8 issue 03): a block is the
 * pinyin line (~5mm) + one model row + N practice rows of BOX_MM boxes with
 * BOX_GAP_MM between them, in two columns. Never fewer than two — a page
 * always holds at least one row of the grid.
 */
export function copyPerPage(repetitions: number): number {
  const blockMm = 5 + BOX_MM + BOX_GAP_MM + repetitions * (BOX_MM + BOX_GAP_MM);
  const rows = Math.floor(
    (PAGE_CONTENT_HEIGHT_MM - COPY_PAGE_HEADER_MM) / (blockMm + COPY_BLOCK_GAP_MM),
  );
  return Math.max(2, rows * COPY_COLUMNS);
}

export type SheetItem = { id: string; text: string; pinyin: string };

export type SheetPage<T extends SheetItem = SheetItem> = {
  pageNumber: number;
  blocks: T[];
};

/** A 抄寫 Sheet's pages: `perPage` blocks each, in the order they were made. */
export function layoutSheet<T extends SheetItem>(
  items: T[],
  perPage: number,
): SheetPage<T>[] {
  const pages: SheetPage<T>[] = [];
  for (let start = 0; start < items.length; start += perPage) {
    pages.push({
      pageNumber: pages.length + 1,
      blocks: items.slice(start, start + perPage),
    });
  }
  return pages;
}

/* ── 默寫 ──────────────────────────────────────────────────────────── */

/** Boxes in one line of a block: as many as the page's width holds. */
export const BOXES_PER_LINE = Math.floor(
  (PAGE_CONTENT_WIDTH_MM + BOX_GAP_MM) / (BOX_MM + BOX_GAP_MM),
);

/** A 默寫 block's width (mm): one box per character, BOX_GAP_MM apart. */
export function blockWidthMm(charCount: number): number {
  return charCount * BOX_MM + Math.max(0, charCount - 1) * BOX_GAP_MM;
}

/**
 * A 默寫 block's height on paper (mm): the hint slot, the pinyin line, and
 * the boxes — a line of BOXES_PER_LINE at a time. It follows from the
 * character count alone: the pinyin that does not line up with the
 * characters prints in the pinyin slot, not on a line of its own, so the
 * layout can be decided before the sheet is rendered.
 */
export function blockHeightMm(charCount: number): number {
  const lines = Math.max(1, Math.ceil(charCount / BOXES_PER_LINE));
  return (
    HINT_SLOT_MM + PINYIN_LINE_MM + lines * BOX_MM + (lines - 1) * BOX_GAP_MM
  );
}

export type SheetRow<T> = { blocks: T[] };

export type RecallPage<T> = {
  pageNumber: number;
  rows: SheetRow<T>[];
};

/**
 * A 默寫 Sheet's pages (phase 12 issue 01): the blocks run into rows in the
 * order they were made — the next word joins the open row while it fits,
 * WORD_GAP_MM after the last, and otherwise starts the next row — and the
 * rows fill a page until the next would run past the page's height. A word
 * wider than the page has a row to itself, its boxes wrapping. Whatever a
 * block carries beyond the SheetItem shape (a hint, a 生字詞 id) pages with
 * it.
 */
export function layoutRecall<T extends SheetItem>(items: T[]): RecallPage<T>[] {
  // A one-line block's height: every block of a row that has more than one.
  const LINE_MM = HINT_SLOT_MM + PINYIN_LINE_MM + BOX_MM;

  const pages: RecallPage<T>[] = [];
  let rows: SheetRow<T>[] = [];
  let row: T[] = [];
  // Millimetres: the page's height in use, the open row's width in use and
  // the open row's height (a block alone in its row may be two lines tall).
  let pageMm = 0;
  let rowMm = 0;
  let rowHeightMm = LINE_MM;

  const closeRow = () => {
    rows.push({ blocks: row });
    pageMm += rowHeightMm;
    row = [];
    rowMm = 0;
    rowHeightMm = LINE_MM;
  };
  const openRow = (heightMm: number) => {
    if (rows.length === 0) return;
    // The row does not fit under the ones already on the page: a new page.
    if (pageMm + ROW_GAP_MM + heightMm > PAGE_CONTENT_HEIGHT_MM) {
      pages.push({ pageNumber: pages.length + 1, rows });
      rows = [];
      pageMm = 0;
    } else {
      pageMm += ROW_GAP_MM;
    }
    rowHeightMm = heightMm;
  };

  for (const item of items) {
    const charCount = Math.max(1, Array.from(item.text).length);
    const width = blockWidthMm(charCount);
    const height = blockHeightMm(charCount);
    const tooWide = width > PAGE_CONTENT_WIDTH_MM;
    // The next word joins the open row while it fits; a wider one never
    // joins a row that is open.
    if (row.length > 0 && (tooWide || rowMm + WORD_GAP_MM + width > PAGE_CONTENT_WIDTH_MM)) {
      closeRow();
    }
    if (row.length === 0) {
      openRow(height);
    } else {
      rowMm += WORD_GAP_MM;
    }
    row.push(item);
    rowMm += Math.min(width, PAGE_CONTENT_WIDTH_MM);
    if (tooWide) closeRow();
  }
  if (row.length > 0) closeRow();
  if (rows.length > 0) pages.push({ pageNumber: pages.length + 1, rows });
  return pages;
}
