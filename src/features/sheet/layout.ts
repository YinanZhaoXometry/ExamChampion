import { BOX_GAP_MM, BOX_MM } from "./constants";
import type { SheetKind } from "./constants";

/**
 * The sheet pagination seam (spec, Testing Decisions). The 默寫 page keeps
 * the stage-1 shape — ten blocks, two columns × five rows — so
 * PAGES_PER_SHEET_BLOCKS stays its constant and layoutSheet's default. A
 * 抄寫 block grew with 每字寫幾遍 (phase 8 issue 03), so its page count is
 * derived: perPageFor sets how many blocks fit an A4 page and layoutSheet
 * paginates by it. Whatever a block carries beyond the SheetItem shape (a
 * hint, a 生字詞 id) pages with it.
 */
export const PAGES_PER_SHEET_BLOCKS = { perPage: 10, columns: 2, rows: 5 };

/** The paper a block row has to fit in: A4 portrait, @page 14mm margins. */
const PAGE_CONTENT_MM = 297 - 2 * 14;

/** The page's own furniture (the section's breathing room at the top). */
const PAGE_HEADER_MM = 14;

/** The gap between two blocks in a column. */
const BLOCK_GAP_MM = 4;

/**
 * Blocks per A4 page (phase 8 issue 03): a copy block is the pinyin line
 * (~5mm) + one model row + N practice rows of BOX_MM boxes with BOX_GAP_MM
 * between them, in two columns. 默寫 keeps ten. Never fewer than two — a
 * page always holds at least one row of the grid.
 */
export function perPageFor(kind: SheetKind, repetitions: number): number {
  if (kind === "recall") return PAGES_PER_SHEET_BLOCKS.perPage;
  const blockMm =
    5 + BOX_MM + BOX_GAP_MM + repetitions * (BOX_MM + BOX_GAP_MM);
  const rows = Math.floor(
    (PAGE_CONTENT_MM - PAGE_HEADER_MM) / (blockMm + BLOCK_GAP_MM),
  );
  return Math.max(2, rows * PAGES_PER_SHEET_BLOCKS.columns);
}

export type SheetItem = { id: string; text: string; pinyin: string };

export type SheetPage<T extends SheetItem = SheetItem> = {
  pageNumber: number;
  blocks: T[];
};

export function layoutSheet<T extends SheetItem>(
  items: T[],
  perPage: number = PAGES_PER_SHEET_BLOCKS.perPage,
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
