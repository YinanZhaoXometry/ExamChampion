# Issue 01: a 默寫 Sheet packs like text

Status: todo

- [ ] `src/features/sheet/layout.test.ts` first: `layoutRecall` packs blocks
      by their width, rows by their height
- [ ] `src/features/sheet/constants.ts`: the geometry — the page, the hint
      slot, the pinyin line, the gap between two 生字詞 and between two rows
- [ ] `src/features/sheet/layout.ts`: `blockWidthMm`, `blockHeightMm`,
      `layoutRecall` (pages → rows → blocks); `perPageFor("recall")` and the
      stage-1 ten go
- [ ] `src/features/sheet/components.tsx`: `RecallBlock` is as wide as its
      characters; the pinyin that does not line up prints in the pinyin slot;
      a flag reads a few characters and keeps its sentence as its title
- [ ] `src/app/print/[id]/page.tsx`: a 默寫 Sheet renders the seam's rows
