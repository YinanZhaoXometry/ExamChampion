/**
 * The sheet pagination seam (slice 03 fills this in; issue 01 only proves the
 * module is wired): ten blocks per A4 page, two columns × five rows.
 */
export const PAGES_PER_SHEET_BLOCKS = { perPage: 10, columns: 2, rows: 5 };

export type SheetPage = {
  pageNumber: number;
  blocks: { id: string; text: string; pinyin: string }[];
};

export function layoutSheet(
  items: { id: string; text: string; pinyin: string }[],
): SheetPage[] {
  return [];
}
