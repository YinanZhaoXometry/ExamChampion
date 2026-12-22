# Issue 02: the notebook paper

Status: done

Blocked by: 01

- [x] `src/app/globals.css`: the lattice (`.notebook-grid`, 13 × 14mm,
      0.3mm lines — the container draws top+left, every cell right+bottom, so
      no line doubles), the per-kind square pitch (25mm 默寫 / 19mm 抄寫),
      the hint area, the band, the 田字格 with its dashed cross, the pinyin
      fallback line; `.sheet-rows` / `.sheet-row` and the unused
      `.print-only` removed; the last page's break now targets the wrapper
      (each page sits beside its strip in one).
- [x] `src/features/sheet/components.tsx`: the editors split from the paper —
      `RecallLineEditor` / `CopyLineEditor` (flag, faint 生字詞, pinyin and
      hint inputs, the printed-form note, save-on-blur) render in the
      screen-only strip above each page; the paper (`RecallSheetPages` /
      `CopySheetPages` → `RecallCellView` / `CopyCellView` / `BlankCell`) is
      the lattice alone, blank squares ruled identically (found in the walk:
      a blank cell carried the hint area on a 抄寫 Sheet too and squeezed its
      田字格 to ~10mm — fixed with `withHint`).
- [x] `src/app/print/[id]/page.tsx`: both kinds placed on the server
      (`layoutCopyNotebook` / `layoutRecallNotebook`, `gridCells`), pages of
      plain data to the client views.
- [x] `paper.test.ts`: the CSS and the constants kept together on the new
      selectors.
- [x] The walk (dev server, seeded Sheets, screenshots): 默寫 — pinyin above
      each of its squares, the hint □校 / 友□ over the first square, blank
      squares ruled; 抄寫 — model characters in their squares with pinyin
      above, two practice rows under each, every square 14mm; editing — a
      pinyin typed in the strip saves on blur and the paper shows it after
      reload.
