# Issue 01: a 默寫 Sheet packs like text

Status: done

- [x] `src/features/sheet/layout.test.ts` first: `layoutRecall` packs blocks
      by their width, rows by their height
- [x] `src/features/sheet/constants.ts`: the geometry — the page, the hint
      slot, the pinyin line, the gap between two 生字詞 and between two rows
- [x] `src/features/sheet/layout.ts`: `blockWidthMm`, `blockHeightMm`,
      `layoutRecall` (pages → rows → blocks); `perPageFor("recall")` and the
      stage-1 ten go
- [x] `src/features/sheet/components.tsx`: `RecallBlock` is as wide as its
      characters; the pinyin that does not line up prints in the pinyin slot;
      a flag reads a few characters and keeps its sentence as its title
- [x] `src/app/print/[id]/page.tsx`: a 默寫 Sheet renders the seam's rows

Notes, 2026-12-06: `layoutSheet` keeps 抄寫 by a count and takes the count
as its argument (`copyPerPage(repetitions)`); `PAGES_PER_SHEET_BLOCKS` —
stage 1's ten, two columns × five rows — is gone with the grid it described.
A 默寫 page holds nine rows (9 × 25mm + 8 × 4mm = 257mm of the 269): 45
two-character words. The seam's first version counted the row gap twice and
put the ninth row on a new page; the test caught it before the screen did.
The pinyin that does not line up with the characters now prints in the pinyin
slot above the boxes (it printed on a line above the hint), so a block never
changes height. The flags read 未有拼音 / 未有提示 / 提示全遮 on the Sheet and
keep their sentences as titles. `paper.test.ts` reads globals.css and the
preview page: the CSS says the constants' numbers.
