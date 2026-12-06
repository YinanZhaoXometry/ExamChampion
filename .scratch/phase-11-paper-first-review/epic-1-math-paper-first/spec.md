# Spec: 數學 leads on paper (Phase 11, Epic 1)

The owner's decision of 2026-12-05. Asked in the gap review
「數學这一半，你想要的主干是哪一条？」, they chose 「紙上为主」, the option
described to them as: 跟語文一致：首頁和學習本以「生成列印練習」为主入口，
孩子只写纸、家长批改；屏幕练习（單題死磕）降为可选。

Their order of 2026-12-06: 「完成上述的 Phase 11 的修复清单的 plan」.

Today `/math` leads with 為你推薦 → 學習本 →「⚡ 單題死磕」, the screen route
(AI variants, a self-reported 對／錯), and the paper route is reached only by
finding 列印練習. This epic turns the main route to paper and leaves the
screen one in place.

## Decisions

- **Where the lead card sits:** on `/math`, between the goal hero and
  為你推薦. It is server-rendered from the default 學習本
  (`getOrCreateDefaultBook` → `getBookQuestions`), the read `/math/print`
  already makes.
- **What it offers:** the 學習本's questions that are available and not yet
  消滅. A count choice — 5 題, 10 題, 全部 — with 10 the default.
  [ASSUMPTION: the owner named no number; it was chosen against the 語文
  picker's 目標約 20 and the paper's one question per A4 page.]
- **Which questions:** `pickForPrint` (pure, `src/features/print/pick.ts`).
  Questions already attempted and not yet 消滅 come first (卡在哪練哪), then
  the rest; inside each group the oldest added first. Never more than
  `PRINT_SESSION_MAX_QUESTIONS` (100).
- **Empty states:** an empty 學習本 offers 去題庫逛逛; a 學習本 with nothing
  unmastered says so.
- **The 學習本 detail pane:** 「🖨️ 列印這一題」 is the primary action (the
  existing `QuickPrintButton`); 「⚡ 單題死磕」 stays as a secondary link,
  worded as the screen option.
- **The picker's cap:** 全選未掌握 on `/math/print` selects at most 100 —
  more would be refused by `createSession`.
- **Untouched:** 為你推薦, the printed paper (one question per A4 page), the
  practice page and its copy, the grading flow.

## Testing

Seams, per the repo's Testing Decisions (pure functions under node, no
database): `pickForPrint`. What it catches: the order and the cap. What it
misses: the page's wiring, which issue 08 checks in a browser.
