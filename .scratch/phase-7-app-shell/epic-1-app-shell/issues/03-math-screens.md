# 03: Math screens — the 數學 screens and /admin wear the shell

**What to build:** the 數學 home, 題庫, 學習本, 練習, 列印練習 (list and detail), 設定 and 題庫管理後台 render the page shell in place of the headers each hand-rolled; 返回首頁 and 返回學生端 retire. The bar names each screen (數學, 題庫, 學習本, 練習, 列印練習, 設定, 題庫管理後台; a detail shows its session's title), and the row 首頁 · 題庫 · 學習本 · 列印練習 · 設定 makes every 數學 screen one tap from every other — 題庫 and the grading list no longer depend on an empty state or the browser's back. The 列印練習 detail keeps 顯示全部答案, 合訂列印 and 完成練習 in its bar through a client provider, the way the Study Book's batch bar works. 題庫管理後台 wears the shell with neither subject current and no row. The content widths become two.

Spec: [spec.md](../spec.md) (Implementation Decisions: the 列印練習 detail keeps its three actions in the bar; widths and padding; under 768px; nothing below the shell changes) · UI: [EXPERIENCE.md](../../../../docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/EXPERIENCE.md) (Information Architecture, Component Patterns, State Patterns) and [DESIGN.md](../../../../docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/DESIGN.md) (Layout & Spacing) · IDs: R2, R3, R4, R7, R8, R10.

**Blocked by:** 01-shell-tracer.

**Status:** ready-for-agent

- [ ] the seven 數學 screens and /admin wear the shell; no hand-rolled header remains under /math or /admin, and no 返回首頁 or 返回學生端
- [ ] the row reads 首頁 · 題庫 · 學習本 · 列印練習 · 設定 on every 數學 screen; 練習 marks 學習本 and a 列印練習 detail marks 列印練習
- [ ] one tap on 語文 from any 數學 screen opens /list; 登出 is on every 數學 screen
- [ ] on a 列印練習 detail the three bar actions work as before (顯示全部答案 / 收起全部答案, 合訂列印, 完成練習, then ✓ 已完成); printed, the 訂正單 is the paper alone
- [ ] /admin shows neither subject current and no row; a non-admin sees the 無權限 card inside the shell, its button in the primary indigo
- [ ] the 數學 home, 設定 and 練習 are 896px wide, 學習本 and /admin 1280px; 練習's question title is an h2
- [ ] practising, grading, the agent, adding a goal and saving 設定 work as before
- [ ] typecheck, lint and the unit tests pass
