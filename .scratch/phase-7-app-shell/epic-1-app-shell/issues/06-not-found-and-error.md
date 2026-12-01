# 06: Not found and error, in Traditional Chinese

**What to build:** an address that does not exist, and a render that fails, answer in Traditional Chinese instead of the framework's English pages. The not-found page shows the shell when there is a session (a bare card when there is none) and its button reads 返回首頁 under /math, 返回字庫 elsewhere. The error page is the bare card with 重新載入 and a quiet way back. The two 數學 detail pages, which already answer not-found for an id that is not the user's, land on it.

Spec: [spec.md](../spec.md) (Implementation Decisions: a not-found page and an error page at the root of the routes) · UI: [EXPERIENCE.md](../../../../docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/EXPERIENCE.md) (Component Patterns: Not-found card, Error card; State Patterns) · IDs: R11.

**Blocked by:** 01-shell-tracer.

**Status:** ready-for-agent

- [x] an address that does not exist answers 找不到這一頁 in Traditional Chinese: inside the shell when signed in, a bare card with 返回字庫 when signed out
- [x] a 數學 detail page whose id is not the user's answers the same page, with 返回首頁 under /math
- [x] a failed render shows 版面出了問題，請重新載入。 with 重新載入 and a quiet 返回字庫
- [x] the production build passes with both pages

- 2026-12-01, done by the agent session in the worktree. A root not-found page (a server component) shows the page shell when there is a session and a bare card when there is none; the card is a client component that reads the path for its button, 返回首頁 under /math and 返回字庫 elsewhere. Signed out, an address that does not exist answers 404 with 找不到這一頁 and 返回字庫 and nothing in English; signed in, it answers inside the shell with no row (no subject), and a 數學 detail id that is not the user's lands on the same page under the 數學 row, with 返回首頁. A root error page (a client component, as a boundary must be) shows 版面出了問題，請重新載入。, 重新載入 and the quiet 返回字庫; it was shown by a throwaway route that failed to render on purpose, signed in, and the route was deleted at once. The not-found page reads the session, so it declares itself a blocking route (`export const instant = false`), the way the signed-in screens do: without it the dev log carried the "runtime data during prerendering" warning for `/_not-found`. The production build is checked in the sweep. 161 unit tests, typecheck and lint pass.
