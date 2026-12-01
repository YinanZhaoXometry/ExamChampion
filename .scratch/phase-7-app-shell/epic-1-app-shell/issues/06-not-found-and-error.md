# 06: Not found and error, in Traditional Chinese

**What to build:** an address that does not exist, and a render that fails, answer in Traditional Chinese instead of the framework's English pages. The not-found page shows the shell when there is a session (a bare card when there is none) and its button reads 返回首頁 under /math, 返回字庫 elsewhere. The error page is the bare card with 重新載入 and a quiet way back. The two 數學 detail pages, which already answer not-found for an id that is not the user's, land on it.

Spec: [spec.md](../spec.md) (Implementation Decisions: a not-found page and an error page at the root of the routes) · UI: [EXPERIENCE.md](../../../../docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/EXPERIENCE.md) (Component Patterns: Not-found card, Error card; State Patterns) · IDs: R11.

**Blocked by:** 01-shell-tracer.

**Status:** ready-for-agent

- [ ] an address that does not exist answers 找不到這一頁 in Traditional Chinese: inside the shell when signed in, a bare card with 返回字庫 when signed out
- [ ] a 數學 detail page whose id is not the user's answers the same page, with 返回首頁 under /math
- [ ] a failed render shows 版面出了問題，請重新載入。 with 重新載入 and a quiet 返回字庫
- [ ] the production build passes with both pages
