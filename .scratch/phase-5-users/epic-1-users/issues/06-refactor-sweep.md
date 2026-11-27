# 06: Refactor sweep — cleanup only

**What to build:** the closing cleanup pass for the phase. The session read and the ownership filter written once and called everywhere they are needed, instead of repeated in each query and action; the Traditional Chinese strings of sign-in, sign-up and sign-out defined once; dead imports and duplicated markup gone from the files this phase touched. Scope pushed out of another slice becomes a new issue. No new behavior.

Spec: [spec.md](../spec.md) · IDs: — (build-quality pass; behavior frozen to 01–05).

**Blocked by:** 01-auth-tracer, 02-login-page, 03-guard-and-corner, 04-ownership, 05-legacy-claim.

**Status:** ready-for-agent

- [ ] all tests still green and typecheck and lint clean; no behavior change (the Done-when checks of 01–05 still hold)
- [ ] the session read is one function, called first in every page and action; an ownership filter is one helper, not a hand-written `and(...)` in each query
- [ ] the sign-in, sign-up and sign-out strings are each defined once
- [ ] no unused import or dead branch remains in the files this phase touched

## Comments
