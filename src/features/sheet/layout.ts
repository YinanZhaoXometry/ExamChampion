/**
 * The sheet pagination seam (spec, Testing Decisions): ten blocks per A4
 * page, two columns × five rows, order preserved, overflow pages in order.
 * The preview renders one page section per SheetPage. Whatever a block
 * carries beyond the SheetItem shape (a hint, a 生字詞 id) pages with it.
 */
export const PAGES_PER_SHEET_BLOCKS = { perPage: 10, columns: 2, rows: 5 };

export type SheetItem = { id: string; text: string; pinyin: string };

export type SheetPage<T extends SheetItem = SheetItem> = {
  pageNumber: number;
  blocks: T[];
};

export function layoutSheet<T extends SheetItem>(items: T[]): SheetPage<T>[] {
  const pages: SheetPage<T>[] = [];
  for (let start = 0; start < items.length; start += PAGES_PER_SHEET_BLOCKS.perPage) {
    pages.push({
      pageNumber: pages.length + 1,
      blocks: items.slice(start, start + PAGES_PER_SHEET_BLOCKS.perPage),
    });
  }
  return pages;
}
