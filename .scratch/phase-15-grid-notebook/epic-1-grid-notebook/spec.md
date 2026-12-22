# Phase 15: the 方格本 paper — spec

Status: done

## The order (owner, 2026-12-22, verbatim)

「所有最终列印的纸应该是基于语文的方格本来的，即A4纸张的主体部分被画上了语文
本子的方格，如果有注音则注明在对应的方格的上方」

One message, no review, no PRD before it — tracked here only (phase 13/14
pattern). No BMad epic.

## What it means

Every 語文 Sheet that finally prints — a 抄寫 Sheet and a 默寫 Sheet alike
(the 批改 re-print opens the same preview, so it inherits) — stops being a
floating arrangement of blocks and becomes a page of a Chinese grid exercise
book (方格本): the A4 body is a continuous lattice of squares, each character
occupying one square, and a character with a reading carries that reading in
the band above its own square.

## What the code had

- `src/features/sheet/layout.ts`: a 抄寫 page is `layoutSheet` over
  `copyPerPage` — a count of blocks in **two columns**; a 默寫 page is
  `layoutRecall` — words packed side by side, `WORD_GAP_MM` (6mm) between two
  words and `ROW_GAP_MM` (4mm) between rows, so the squares never form a
  lattice.
- `src/features/sheet/components.tsx`: `CopyBlock` (pinyin input, model row
  with the character in a 田字格, then 每字寫幾遍 empty rows) and `RecallBlock`
  (flag + pinyin input + hint input on screen; hint slot 6mm, pinyin line 5mm,
  empty boxes on paper) each draw their own boxes with `BOX_GAP_MM` (2mm)
  between them.
- `src/app/print/[id]/page.tsx` lays the two columns (`grid grid-cols-2`) and
  the packed rows (`.sheet-rows` / `.sheet-row` in `globals.css`).
- The owner's 2026-12-03 pick that the 抄寫 Sheet keeps stage 1's two-column
  grid is **superseded by today's order** (「所有…」 covers it).

## The design (coach defaults of 2026-12-22, open to the owner's veto)

Both kinds render on one notebook lattice (phase 15):

- **The squares.** The 田字格 stays `BOX_MM` (14mm, phase 8) with its dashed
  cross; the squares stand **contiguous** — one 0.3mm line between neighbours,
  a frame round the body — like a printed 本子, not 2mm apart.
- **The ruling.** Every square carries the 5mm pinyin band above it
  (`PINYIN_LINE_MM`), blank or filled — that is the ruling of a 拼音田字格本,
  and it keeps every row the same height. A 默寫 square also carries the 6mm
  hint area above the band (`HINT_SLOT_MM`, phase 12's slot, kept on every
  square of the kind so rows line up) — a word's printed hint sits over its
  first square. One square's pitch: 19mm on a 抄寫 Sheet, 25mm on a 默寫 Sheet.
- **The grid.** 13 squares to a row (182mm of body), 14 square-rows to a
  抄寫 page, 10 to a 默寫 page — the lattice fills the body and the unused
  squares stay gridded and blank, as the page of a 本子 does.
- **Pinyin.** One syllable above its own square (`syllablesForLine`, phase 8);
  when the stored line does not split one-to-one, the whole line prints across
  the word's bands (never a misaligned square).
- **抄寫 block.** One 生字詞 = its model row (character printed in its square,
  pinyin above it) then 每字寫幾遍 empty rows of the same width — kept whole;
  blocks run side by side with one blank square between two, then wrap to the
  next band; a block that no longer fits the page's rows starts a new page.
- **默寫 word.** One 生字詞 = one row of empty squares, its pinyin above each,
  its hint over the first; words run side by side with one blank square
  between two, then wrap; a word wider than the row wraps inside itself, as
  `blockHeightMm` did (phase 12).
- **Editing stays on the preview** (phase 12: pinyin and hint editable on
  screen, saved on blur, paper shows the saved text — phase 14). The editors
  can no longer sit inside the lattice, so each page's strip of editors
  (flag, the 生字詞 faint beside it, the pinyin and hint inputs, the saved
  note) stands **above that page, screen only**; the paper below is what
  prints, exactly.
- **Out of scope:** the 數學 sheets (「基于语文的方格本」 names the 語文
  notebook; they keep the global 14mm `@page`), 查字's screen 田字格, 批改,
  the picker. No migration.

## Slices

| # | Issue | What |
|---|-------|------|
| 01 | notebook-layout | The grid constants and the two layout seams (`layoutCopyNotebook`, `layoutRecallNotebook`) with their tests |
| 02 | notebook-paper | The paper components (editors split from paper), the preview page, the print CSS, `paper.test.ts` |
| 03 | records-verification | The records (AGENTS.md phase 15, issue-tracker.md) and the verification run |

## Acceptance

- A 抄寫 Sheet preview and a 默寫 Sheet preview each render the body as one
  continuous lattice of 14mm 田字格; pinyin above the square it belongs to;
  the printed page carries no block furniture (no two columns, no word gaps).
- `pnpm test`, `pnpm typecheck`, `pnpm lint` green; the traditional/import
  walk (`traditional.test.ts`) still green (no new client-side heavies).
- The screen preview keeps editing (pinyin on both kinds, hint on 默寫) with
  save-on-blur, and the paper shows the saved text.
