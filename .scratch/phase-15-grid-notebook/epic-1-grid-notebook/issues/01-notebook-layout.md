# Issue 01: the notebook layout seam

Status: done

- [x] `src/features/sheet/constants.ts`: `GRID_COLS` (13) and the per-kind
      square-row counts `COPY_ROWS` (14) / `RECALL_ROWS` (10), derived from
      the page and square numbers already there; `BOX_GAP_MM`, `WORD_GAP_MM`
      and `ROW_GAP_MM` removed (the lattice has no gaps — one line between
      neighbours).
- [x] `src/features/sheet/layout.ts` rewritten: `layoutRecallNotebook` (words
      kept whole, one blank square between two, wrap to the next square-row —
      a wrapped word's followers start under all of it), `layoutCopyNotebook`
      (blocks kept whole, bands closed on width, the next band starts under
      the band's tallest block), `linesFor` / `colsFor`, and `gridCells` —
      the page's full lattice as a rows × columns matrix, blank squares
      included. `copyPerPage`, `layoutSheet`, `layoutRecall`, `blockWidthMm`,
      `blockHeightMm`, `BOXES_PER_LINE` gone.
- [x] `layout.test.ts` rewritten around the seams (20 tests): the numbers,
      the packing, the wide-word wrap, the keep-whole page break, the matrix.
