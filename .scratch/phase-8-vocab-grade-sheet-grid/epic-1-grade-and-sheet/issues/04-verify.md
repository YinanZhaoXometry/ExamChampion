# 04: 驗證

**What to build:** the phase's own gate before merge: full unit run,
typecheck, lint, production build, the migration applied to the dev
database, and a printed-PDF check of the new layout (page count, 14mm boxes,
per-box pinyin, practice-row count matches 每字寫幾遍) for a 抄寫 and a 默寫
Sheet with 2-, 3- and 4-character words.

**Status:** done

- [x] `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build` all pass
- [x] migration generated and applied to the dev database
- [x] printed PDFs checked: boxes measure 14mm; a 3-character word has 3
      boxes per row; per-box pinyin; practice rows = 每字寫幾遍; 默寫 all empty
- [x] merged to main, worktree and branch removed

- 2026-12-03. 180 unit tests (21 files) pass; typecheck, lint and the
  production build are clean. Verified in the browser as the dev user and on
  paper through headless Chrome (`preferCSSPageSize`): both Sheets print
  exact A4, one page for five words, no screen chrome; the bbox pitch
  between character centers is 45.34pt = 16.00mm (14mm box + 2mm gap), and
  the model glyph box is 33.7pt tall (8.5mm Kai) inside the 田字格. Dev-database
  words used: 誼, 學 (1字), 聰明 (2字), 圖書館 (3字), 一鳴驚人 (4字).
