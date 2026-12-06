# Spec: the Sheet picks, packs and prints (Phase 12, Epic 1)

The owner's words of 2026-12-06, verbatim, on the 列印練習紙 page:

> 列印练习纸的页面：
> 默写功能
> 需要支持一键选择多个生字，比如15个，这个数量可以设置并且记忆在用户的个人设置中。
> 另外选中的字，预览练习纸的时候每个字之间间隔太大，点击打印以后也是可以看我发的截图，另外这个打印预览内容和纸张边缘之间没有任何margin

Their screenshot: a 默寫 Sheet of three single characters on an otherwise empty A4 — one box at the top-left corner, one at the top of the second column, one on the next row; nothing between them and the paper's edge.

## What was wrong (read from the code and reproduced in a browser, 2026-12-06)

- **The spacing.** A 默寫 Sheet still paginates as stage 1 laid it out: ten blocks to a page, two columns × five rows (`PAGES_PER_SHEET_BLOCKS`). Phase 8 shrank the block to one row of 14mm boxes but left the grid, so each 生字詞 sits alone in a cell half a page wide and the screen preview shows the same grid.
- **The margin.** `@page { margin: 14mm }` is in `globals.css`, and printed from headless Chrome it gives 14mm. A print dialog's margin setting overrides it: with 「無」/None the page box has no margin and the Sheet starts at the paper's edge, as in the screenshot. CSS alone cannot promise a margin.

## Decisions

- **一鍵選字.** One button on the picker ticks a saved number of 未會 生字詞. The number is the user's, on the 設定 screen beside 年級 (`user_settings.sheet_pick_count`, migration 0011).
- **A 默寫 Sheet packs like text.** Each block is as wide as its characters (a 14mm 田字格 each, 2mm apart); blocks run left to right and wrap, 6mm between two 生字詞, 4mm between two rows. A page holds as many rows as fit.
- **A block's paper height depends on its character count alone.** The hint keeps a 6mm slot above every block, empty or not, so the pinyin lines of a row line up and a hint typed on the preview has its place. When the pinyin's syllables do not line up with the characters, the whole line prints in the pinyin slot above the boxes — it printed above the hint before — so the block does not grow.
- **The page draws its own margin.** `@page` says `margin: 0`; each page pads 14mm itself, on screen and on paper. On screen the Sheet is a stack of A4 pages.
- **抄寫 is untouched** except for the margin: its layout is the owner's pick of 2026-12-03.

[ASSUMPTION: the coach's, open to the owner's veto — the numbers (6mm, 4mm, the 6mm hint slot, 14mm), the saved count's default of 15 and its range 5–30, 一鍵選字 offered on a 抄寫 Sheet too, which words it takes and what it does to a selection already made (issue 03).]

## Rules it keeps

RULE-3 (nothing is marked on the Sheet), RULE-4 (never a asked 生字詞's character on paper; the preview page's title stays ASCII), RULE-5 (a setting is the signed-in user's own).

## Testing

Seams: `layout.ts` (`layoutRecall`: widths, rows, pages) and `picker-model.ts` (which rows a 默寫 or 抄寫 Sheet offers, in what order, and what 一鍵選字 ticks), both pure. What they miss: the paper itself and the screens, which epic 2 issue 04 checks in a browser and on a printed PDF.
