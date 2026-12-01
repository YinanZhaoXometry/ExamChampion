# 02: Chinese screens — the four other 語文 screens wear the shell

**What to build:** the picker, the Sheet preview, the sessions list and the marking view render the page shell in place of their own headers. The links those headers carried to other screens (✅ 批改, 🖨️ 列印, 返回字庫, 返回批改列表) retire: the row is the way around. The preview's shell is not printed and its own toolbar keeps 返回字庫 and 列印, without a second corner. A Sheet or a marking record that is not the user's shows its line inside the shell. The 字庫's loading skeleton carries the row.

Spec: [spec.md](../spec.md) (Implementation Decisions: one page shell component; header links to other screens retire; on paper the shell is not printed) · UI: [EXPERIENCE.md](../../../../docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/EXPERIENCE.md) (Information Architecture, State Patterns) · stage 1's spines for the inside of each screen · IDs: R1, R3, R4, R8.

**Blocked by:** 01-shell-tracer.

**Status:** ready-for-agent

- [ ] /print, /print/[id], /marking and /marking/[id] wear the shell; no link to another screen remains in the bar of a 語文 screen
- [ ] 批改 is one tap from /list and /print; 列印練習紙 is one tap from /list and /marking
- [ ] the preview's row marks 列印練習紙; the marking view's row marks 批改
- [ ] printed, the Sheet is the exercise alone (no bar, no row); on screen the preview's toolbar keeps 返回字庫 and 列印, and the corner appears once
- [ ] a Sheet or a marking record that is not the user's shows its own line (找不到這份練習紙 / 找不到這份練習記錄) inside the shell
- [ ] the /list skeleton shows the bar and the row
- [ ] `/` still redirects to /list; signing in from `/login?callbackURL=/math/book` lands there; a copy Sheet prints and marks as before
- [ ] typecheck, lint and the unit tests pass
