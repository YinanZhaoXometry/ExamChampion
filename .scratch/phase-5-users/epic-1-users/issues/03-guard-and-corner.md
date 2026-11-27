# 03: Guard and corner — every screen and action reads the session first

**What to build:** one server helper reads the signed-in user from the request. Every page calls it first and sends a signed-out visitor to `/login?callbackURL=<the page asked for>`; every server action calls it first and refuses without a session. The proxy looks only for the session cookie on `/list`, `/print` and `/marking` and sends a cookie-less visit the same way — a convenience, since a forged or expired cookie is stopped at the page. One shared header — the screen's title and actions, the signed-in email, 登出 — replaces the headers each page copied. 登出 ends the session and lands on `/login`.

Spec: [spec.md](../spec.md) (Implementation Decisions: reading the session, two guards, signing out, the header) · UI:
[EXPERIENCE.md](../../../../docs/initiative-exam-champion-stage-2/tickets/epic-users/ux-users/EXPERIENCE.md)
(User corner, Signed-out redirect, State Patterns) · IDs: R2, R1.

**Blocked by:** 01-auth-tracer.

**Status:** ready-for-agent

- [ ] signed out, a visit to /list, /print, /print/[id], /marking or /marking/[id] lands on `/login` with `callbackURL` set; signing in returns to that page
- [ ] signed in, every one of those screens opens and shows the signed-in email and 登出 in its header
- [ ] 登出 ends the session: the next visit to a protected screen lands on `/login`, and a request with the old cookie is nobody
- [ ] a request with a made-up session cookie passes the proxy and is still sent to `/login` by the page
- [ ] every server action of the list and sheet domains refuses to write without a session (add, paste, edit, remove, create a Sheet, save pinyin, save a hint, complete marking)
- [ ] `/api/auth/*` passes through the proxy untouched
- [ ] the five screens share one header component; each keeps its own title and actions
- [ ] the stage-1 dev warning `uncached data during prerendering` no longer shows on `/print` and `/marking`

## Comments
