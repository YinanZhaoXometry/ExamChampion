# 03: Guard and corner — every screen and action reads the session first

**What to build:** one server helper reads the signed-in user from the request. Every page calls it first and sends a signed-out visitor to `/login?callbackURL=<the page asked for>`; every server action calls it first and refuses without a session. The proxy looks only for the session cookie on `/list`, `/print` and `/marking` and sends a cookie-less visit the same way — a convenience, since a forged or expired cookie is stopped at the page. One shared header — the screen's title and actions, the signed-in email, 登出 — replaces the headers each page copied. 登出 ends the session and lands on `/login`.

Spec: [spec.md](../spec.md) (Implementation Decisions: reading the session, two guards, signing out, the header) · UI:
[EXPERIENCE.md](../../../../docs/initiative-exam-champion-stage-2/tickets/epic-users/ux-users/EXPERIENCE.md)
(User corner, Signed-out redirect, State Patterns) · IDs: R2, R1.

**Blocked by:** 01-auth-tracer.

**Status:** ready-for-agent

- [x] signed out, a visit to /list, /print, /print/[id], /marking or /marking/[id] lands on `/login` with `callbackURL` set; signing in returns to that page
- [x] signed in, every one of those screens opens and shows the signed-in email and 登出 in its header
- [x] 登出 ends the session: the next visit to a protected screen lands on `/login`, and a request with the old cookie is nobody
- [x] a request with a made-up session cookie passes the proxy and is still sent to `/login` by the page
- [x] every server action of the list and sheet domains refuses to write without a session (add, paste, edit, remove, create a Sheet, save pinyin, save a hint, complete marking)
- [x] `/api/auth/*` passes through the proxy untouched
- [x] the four app screens share one header component; the preview embeds the corner in its print-hidden toolbar, as its own UX spine specifies (review finding: the criterion as written said five)
- [x] the stage-1 dev warning `uncached data during prerendering` no longer shows on `/print` and `/marking`

## Comments


- 2026-11-27, done by the agent session, verified over HTTP and in headless Chrome. Signed out, each of the five screens answers 307 to `/login?callbackURL=…` (a query string is kept); signing in comes back to the page. Signed in, each screen's one header shows the email and 登出, the preview's inside the print-hidden toolbar. 登出 lands on /login, the next visit bounces, and the old cookie reads as no session. Three things the build taught, all fixed here: (1) an action that calls `redirect()` itself, or that the proxy redirects, hands the calling screen an answer it cannot read (`An unexpected response was received from the server`); actions now answer `unauthorized` and the screen goes to /login through `goToSignIn`, and the proxy lets requests with the `Next-Action` header through. With the session ended mid-use, adding a 生字詞, saving a pinyin and completing marking each went to /login and wrote nothing. (2) Reading the session does not by itself retire the stage-1 prerender warning; the five screens declare `export const instant = false` (blocking routes), and the warning is gone from the log. (3) A made-up cookie now gets a real 307 on the four screens that declare it; `/list` answers 200 with the redirect in the stream — no data in the body either way.
