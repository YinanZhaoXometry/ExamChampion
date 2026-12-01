# 08: Refactor sweep

**What to build:** nothing new. Cleanup only, after every other slice: what the build left behind — a dead prop, a hand-rolled header, a class list the shell now owns — and the spec's full verification once more on the final tree. Scope pushed out of another slice is a new slice, not this one.

Spec: [spec.md](../spec.md) (Testing Decisions) · IDs: all.

**Blocked by:** 01-shell-tracer, 02-chinese-screens, 03-math-screens, 04-one-name-and-palette, 05-plain-words, 06-not-found-and-error, 07-docs-and-spines.

**Status:** ready-for-agent

- [x] no hand-rolled header, dead header prop or duplicated shell class list remains
- [x] the spec's verification by running the app runs once more on the final tree: typecheck, lint, unit tests, production build, every signed-in screen signed in and signed out, phone width, the two print views, the two root pages

- 2026-12-01, done by the agent session in the worktree, on the final tree. Every signed-in screen opened in a signed-in headless Chrome as a user and as an admin, each with its tab title (字庫, 列印練習紙, the preview's bare Exam Champion, 批改 ×2, 數學, 題庫, 學習本, 練習, 列印練習 ×2, 設定, 題庫管理後台, and the not-found page's own); signed out, each answered 307 to `/login?callbackURL=…` and `/` 307 to `/list`. The switch and the row were clicked through: 語文 from 學習本 lands on the 字庫 and the browser's back returns, 數學 from the 字庫 lands on /math, 題庫, 列印練習 and 設定 from the 數學 home, 列印練習紙 and 字庫 from 批改. The two papers, printed to PDF from headless Chrome: the Sheet one page and the 訂正單 one page (after the review's fix), neither carrying a word of the shell. Phone width at 390: the 字庫 and the 數學 home as an admin and as a user, the name and corner on the first row, the switch beside the scrolling row, the actions full-width on the page color. The reading order inside the bar was read back from the DOM: name, actions, switch, corner, row. Cleanup: the print provider's props type carries the provider's name; no hand-rolled `<header>` remains in the source, and the only 返回首頁 strings are the two the design keeps (the not-found card under /math, the 無權限 card). Left as found and recorded above: the page half of the shell, still hand-rolled on eighteen screens.
- 2026-12-01, the production build. `pnpm build` fails on `/login`, and not for this phase: the page has awaited `searchParams` since phase 5 and no production build was run since. With `export const instant = false` added to it the build passes, 21 pages, `/_not-found` dynamic. Filed as `.scratch/bug-login-blocking-route/bug.md` for its own worktree, per the repo's rule; this phase's own pages build. 164 unit tests, typecheck and lint pass.
