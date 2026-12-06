# Issue 04: the records — docs, the map, the walk in a browser

Status: done (2026-12-07)

- [x] `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build`
- [x] every screen of the phase walked in a browser; the Sheet printed to PDF
      with the dialog's margins default and forced to none, and measured
- [x] AGENTS.md, CONTRIBUTING §4 and §6, docs/project-structure.md,
      docs/GLOSSARY.md

## Notes

The walk ran twice: on the dev server while building, and once more on
`pnpm build` + `pnpm start` (the dev server had served a stale query after
an edit — a settings value missing, a list without its words line — which
the production build showed to be staleness, not the app).

- **The 默寫 Sheet**: 15 words (all two characters) = three rows of five on
  one A4 page, 14mm from every edge; a 48-word Sheet = two pages, no blank
  third. Printed with the dialog's margins at their default and again with
  `@page { margin: 0 !important }` injected: the word boxes sit at the same
  millimetres (`pdftotext -bbox`, compared). With headers and footers asked
  for, none is printed. The 抄寫 Sheet is as it was: 15 words, 每字寫二遍,
  two pages.
- **一鍵選字**: 15 → 14 → 15 on 設定, each read back from
  `user_settings.sheet_pick_count`; the picker's button names the count; one
  press ticks the first 15 未會 words in the List's order (默寫: the 待複習
  words first), and works on a 抄寫 Sheet too.
- **批改**: seven tiles to a row at 1440px, a tapped tile the same size as
  an untapped one (151×66); 完成批改 moves the tapped words to 未會 and the
  rest to 已會 (read back from the database). The header's link lands on the
  Sheet's preview. 刪除: a cancelled confirm leaves the list as it was; a
  confirmed one removes the Sheet and its items while the words keep their
  states. `deleteSheet` called directly with another user's Sheet and with a
  made-up id answers `not_found` and deletes nothing.
- **The read-only view's tags** (已會／未會, standing above their tiles) sit
  inside the list's own padding: a tag's top is 6px above its tile, the
  list's padding is 8px.
- The gate before the merge: 25 files, 229 tests; `tsc --noEmit`, eslint and
  `next build` clean.
