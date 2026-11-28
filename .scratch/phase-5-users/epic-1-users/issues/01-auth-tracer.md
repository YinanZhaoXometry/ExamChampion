# 01: Auth tracer — the library's tables, its route, a sign-up that ends signed in

**What to build:** the thinnest sign-in path. better-auth is installed with the version math-champion pins; its four core tables (user, session, account, verification) are in a new auth feature schema through one migration; the auth instance is set up for email and password only (minimum eight characters, no email verification, no social provider; the name is the email; no IP address or user agent kept); one route handler serves `/api/auth/*`. `BETTER_AUTH_SECRET` is read by the env entry, in `.env.example` and in AGENTS.md §State truth, with a generated value in the dev `.env.local`. A dev seed signs up one throwaway account through the library's own sign-up. Over HTTP, sign-up answers with a session cookie and a session read returns that user; sign-in does the same; a wrong password is refused.

Spec: [spec.md](../spec.md) (Implementation Decisions: auth library, the auth domain, what a user's record holds, environment, HTTP entry, seed) · IDs: R1 groundwork, RULE-5, RULE-6.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [x] one migration adds the user, session, account and verification tables; no existing table changes
- [x] the auth instance allows email and password only: eight characters at least, no email verification, no social provider
- [x] `BETTER_AUTH_SECRET` is required by the env entry, in `.env.example`, and registered in AGENTS.md §State truth, all in the same commit; `BETTER_AUTH_URL` is optional and registered too
- [x] POST sign-up over HTTP sets a session cookie; a session read with that cookie returns the new user's id and email
- [x] POST sign-in over HTTP does the same for that account; a wrong password is refused and sets no cookie
- [x] the stored password is a hash, not the typed password; the stored name equals the email; the session row keeps no IP address and no user agent (or the deviation is recorded here)
- [x] `/api/auth/*` is the only new route; `/list`, `/print` and `/marking` still open as before in this slice
- [x] the dev seed makes one throwaway account and says so; running it twice changes nothing

## Comments


- 2026-11-27, done by the agent session. better-auth 1.7.27 pinned, the version math-champion runs. One migration (0004) adds user, session, account and verification and touches no existing table. Verified over HTTP against the dev server: sign-up 200 with a `Set-Cookie` session token (HttpOnly, SameSite=Lax); a session read with it returns the user's id and email and `null` without it; sign-in 200; a wrong password and an unknown email both 401 `INVALID_EMAIL_OR_PASSWORD` with no cookie; a taken email 422 `USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL`; a seven-character password 400 `PASSWORD_TOO_SHORT` (the last two codes are what issue 02 maps). In the database: `name` equals the email, `image` is null, every session row has `ip_address` and `user_agent` null, and `password` is a 161-character salted hash, never the typed text. One decision changed on the evidence: the library's `disableIpTracking` switch is not used — the library documents it as a security risk because it also drops per-address rate limiting — the session hooks blank the two columns instead, so the address is read to rate-limit and never stored. In dev the library warns once at start that no base URL is set; expected, since the origin comes from each request (`BETTER_AUTH_URL` is for production).
