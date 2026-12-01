# 03: Math screens — the 數學 screens and /admin wear the shell

**What to build:** the 數學 home, 題庫, 學習本, 練習, 列印練習 (list and detail), 設定 and 題庫管理後台 render the page shell in place of the headers each hand-rolled; 返回首頁 and 返回學生端 retire. The bar names each screen (數學, 題庫, 學習本, 練習, 列印練習, 設定, 題庫管理後台; a detail shows its session's title), and the row 首頁 · 題庫 · 學習本 · 列印練習 · 設定 makes every 數學 screen one tap from every other — 題庫 and the grading list no longer depend on an empty state or the browser's back. The 列印練習 detail keeps 顯示全部答案, 合訂列印 and 完成練習 in its bar through a client provider, the way the Study Book's batch bar works. 題庫管理後台 wears the shell with neither subject current and no row. The content widths become two.

Spec: [spec.md](../spec.md) (Implementation Decisions: the 列印練習 detail keeps its three actions in the bar; widths and padding; under 768px; nothing below the shell changes) · UI: [EXPERIENCE.md](../../../../docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/EXPERIENCE.md) (Information Architecture, Component Patterns, State Patterns) and [DESIGN.md](../../../../docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/DESIGN.md) (Layout & Spacing) · IDs: R2, R3, R4, R7, R8, R10.

**Blocked by:** 01-shell-tracer.

**Status:** ready-for-agent

- [x] the seven 數學 screens and /admin wear the shell; no hand-rolled header remains under /math or /admin, and no 返回首頁 or 返回學生端
- [x] the row reads 首頁 · 題庫 · 學習本 · 列印練習 · 設定 on every 數學 screen; 練習 marks 學習本 and a 列印練習 detail marks 列印練習
- [x] one tap on 語文 from any 數學 screen opens /list; 登出 is on every 數學 screen
- [x] on a 列印練習 detail the three bar actions work as before (顯示全部答案 / 收起全部答案, 合訂列印, 完成練習, then ✓ 已完成); printed, the 訂正單 is the paper alone
- [x] /admin shows neither subject current and no row; a non-admin sees the 無權限 card inside the shell, its button in the primary indigo
- [x] the 數學 home, 設定 and 練習 are 896px wide, 學習本 and /admin 1280px; 練習's question title is an h2
- [x] practising, grading, the agent, adding a goal and saving 設定 work as before
- [x] typecheck, lint and the unit tests pass

- 2026-12-01, done by the agent session in the worktree, on the dev server with a signed-in headless Chrome. The seven 數學 screens and /admin render the shell; no hand-rolled header remains under /math or /admin. The 列印練習 detail is split the way the Study Book's batch bar is: a client provider (`PrintDetailProvider`) owns the state and renders the print view after its children, the page passes the shell (with `PrintDetailActions` as its slot) and `PrintDetailBody` through it, both print-hidden; a session created from the 題庫's quick print landed on the detail with its three bar actions live, and its printed 訂正單 held the paper alone. Widths: the home, 設定 and 練習 at 896px, 學習本 and /admin at 1280px; 練習's question title is an h2. As a user who is not an admin (a throwaway account signed up through the library, role `user`), /admin shows the 無權限 card inside the shell with the primary button and no 題庫管理後台 in the corner; as an admin the corner carries it. On the phone the first bar row was reworked into a flex row with `md:contents`: as a grid row its `auto` column kept only the corner's minimum and an admin's name vanished. Seen on the way and left alone, as the epic's Boundaries say: the 練習 toast is fixed at the top and now overlaps the bar's centre for its few seconds, and the agent pane's 送出 button wraps at the right column's width — both inside the 數學 screens, for a 數學 spine. The environment's AI key is refused by the provider (令牌已過期或驗證不正確), so no Variant could be generated during the check; the page and its shell rendered. 160 unit tests, typecheck and lint pass.
