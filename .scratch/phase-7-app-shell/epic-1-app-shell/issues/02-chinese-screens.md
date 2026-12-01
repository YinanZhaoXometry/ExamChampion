# 02: Chinese screens — the four other 語文 screens wear the shell

**What to build:** the picker, the Sheet preview, the sessions list and the marking view render the page shell in place of their own headers. The links those headers carried to other screens (✅ 批改, 🖨️ 列印, 返回字庫, 返回批改列表) retire: the row is the way around. The preview's shell is not printed and its own toolbar keeps 返回字庫 and 列印, without a second corner. A Sheet or a marking record that is not the user's shows its line inside the shell. The 字庫's loading skeleton carries the row.

Spec: [spec.md](../spec.md) (Implementation Decisions: one page shell component; header links to other screens retire; on paper the shell is not printed) · UI: [EXPERIENCE.md](../../../../docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/EXPERIENCE.md) (Information Architecture, State Patterns) · stage 1's spines for the inside of each screen · IDs: R1, R3, R4, R8.

**Blocked by:** 01-shell-tracer.

**Status:** ready-for-agent

- [x] /print, /print/[id], /marking and /marking/[id] wear the shell; no link to another screen remains in the bar of a 語文 screen
- [x] 批改 is one tap from /list and /print; 列印練習紙 is one tap from /list and /marking
- [x] the preview's row marks 列印練習紙; the marking view's row marks 批改
- [x] printed, the Sheet is the exercise alone (no bar, no row); on screen the preview's toolbar keeps 返回字庫 and 列印, and the corner appears once
- [x] a Sheet or a marking record that is not the user's shows its own line (找不到這份練習紙 / 找不到這份練習記錄) inside the shell
- [x] the /list skeleton shows the bar and the row
- [x] `/` still redirects to /list; signing in from `/login?callbackURL=/math/book` lands there; a copy Sheet prints and marks as before
- [x] typecheck, lint and the unit tests pass

- 2026-12-01, done by the agent session in the worktree, on the dev server with a signed-in headless Chrome. The picker, the sessions list and the marking view render the shell with no link to another screen in the bar; the preview renders it print-hidden above its own toolbar, which keeps 返回字庫 and 列印 and no longer carries a second corner; the row marks 列印練習紙 on the preview and 批改 on the marking view; the marking view's bar keeps its 抄寫 / 默寫 chip beside the name. The preview printed to PDF from headless Chrome holds the Sheet alone (two recall blocks, no bar, no row). A marking record that is not the user's shows 找不到這份練習記錄 inside the shell. Signed out, each of the five screens answers 307 to `/login?callbackURL=…`, and `/` answers 307 to `/list`. The sign-in card that lands on the callback path is phase 5's and was not touched; its redirect is unchanged. The /list skeleton renders the shell without a corner; as a blocking route's loading file it is not shown in practice. A dead second `if (!session)` block in the marking view went with the edit. 160 unit tests, typecheck and lint pass.
