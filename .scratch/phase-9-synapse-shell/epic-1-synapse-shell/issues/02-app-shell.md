# 02: 側邊欄殼

**What to build:** `AppShell` (client) replaces `AppHeader` with the same
prop contract but a wrapping layout: 264px glass sidebar (brand block,
grouped nav 語文/數學 with lucide icons, 奧數 item linking
`/math/bank?topic=奧數`, admin group for admins, avatar footer with the
dedicated 登出 button) on lg; mobile top bar + Sheet drawer. Nav data lives
in `shell-model.ts` (pure, tested) with a search-aware active rule. Every
screen that wore `AppHeader` wears `AppShell`; the bank resolves `?topic=`
by name too. All chrome is `print-hidden`.

**Status:** done

- [x] shell-model nav groups + active rule (incl. 奧數 vs 題庫) unit-tested
- [x] all 語文/數學/admin/not-found screens wear the shell; titles stay h1
- [x] avatar dropdown: name, 題庫管理後台 (admin only), 登出 (sign-out → /login)
- [x] mobile: top bar + drawer navigate; desktop: sidebar current item marked
- [x] `/print/[id]` and `/math/print/[sessionId]` print with zero chrome
- [x] typecheck, lint, tests pass

- 2026-12-03, done by the agent session in the worktree. shell-model's grouped nav + the search-aware active rule are unit-tested (題庫 vs 奧數 pinned). The headless walkthrough signs in, sees the sidebar with 字庫 current, reaches /math/bank?topic=奧數 by name, and the print regression prints the phase-8 Sheet on exact A4 with zero chrome (pdftotext finds no 字庫/登出/後台/返回字庫 on paper). The avatar menu signs out to /login. Mobile 390px: top bar + drawer verified.
