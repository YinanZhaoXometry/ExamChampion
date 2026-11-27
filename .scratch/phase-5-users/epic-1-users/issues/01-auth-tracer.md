# 01: Auth tracer — the library's tables, its route, a sign-up that ends signed in

**What to build:** the thinnest sign-in path. better-auth is installed with the version math-champion pins; its four core tables (user, session, account, verification) are in a new auth feature schema through one migration; the auth instance is set up for email and password only (minimum eight characters, no email verification, no social provider; the name is the email; no IP address or user agent kept); one route handler serves `/api/auth/*`. `BETTER_AUTH_SECRET` is read by the env entry, in `.env.example` and in AGENTS.md §State truth, with a generated value in the dev `.env.local`. A dev seed signs up one throwaway account through the library's own sign-up. Over HTTP, sign-up answers with a session cookie and a session read returns that user; sign-in does the same; a wrong password is refused.

Spec: [spec.md](../spec.md) (Implementation Decisions: auth library, the auth domain, what a user's record holds, environment, HTTP entry, seed) · IDs: R1 groundwork, RULE-5, RULE-6.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] one migration adds the user, session, account and verification tables; no existing table changes
- [ ] the auth instance allows email and password only: eight characters at least, no email verification, no social provider
- [ ] `BETTER_AUTH_SECRET` is required by the env entry, in `.env.example`, and registered in AGENTS.md §State truth, all in the same commit; `BETTER_AUTH_URL` is optional and registered too
- [ ] POST sign-up over HTTP sets a session cookie; a session read with that cookie returns the new user's id and email
- [ ] POST sign-in over HTTP does the same for that account; a wrong password is refused and sets no cookie
- [ ] the stored password is a hash, not the typed password; the stored name equals the email; the session row keeps no IP address and no user agent (or the deviation is recorded here)
- [ ] `/api/auth/*` is the only new route; `/list`, `/print` and `/marking` still open as before in this slice
- [ ] the dev seed makes one throwaway account and says so; running it twice changes nothing

## Comments
