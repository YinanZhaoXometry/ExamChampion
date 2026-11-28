# 06: Refactor sweep — cleanup only

**What to build:** the closing cleanup pass for the phase. The session read and the ownership filter written once and called everywhere they are needed, instead of repeated in each query and action; the Traditional Chinese strings of sign-in, sign-up and sign-out defined once; dead imports and duplicated markup gone from the files this phase touched. Scope pushed out of another slice becomes a new issue. No new behavior.

Spec: [spec.md](../spec.md) · IDs: — (build-quality pass; behavior frozen to 01–05).

**Blocked by:** 01-auth-tracer, 02-login-page, 03-guard-and-corner, 04-ownership, 05-legacy-claim.

**Status:** ready-for-agent

- [x] all tests still green and typecheck and lint clean; no behavior change (the Done-when checks of 01–05 still hold)
- [x] the session read is one function, called first in every page and action; an ownership filter is one helper, not a hand-written `and(...)` in each query
- [x] the sign-in, sign-up and sign-out strings are each defined once
- [x] no unused import or dead branch remains in the files this phase touched

## Comments


- 2026-11-28, done by the agent session. The session read was already one function (`requireUser`); the ownership filter was already one helper (`ownedRow`) — the sweep added `ownedTexts` beside it for the twice-written user-and-text filter in marking. The sign-in, sign-up and sign-out strings were already one set (`AUTH_MESSAGES`); the marking view's two inline lines were named. Lint is clean with no warning. No behavior change: the issue-02 and issue-03 browser scenarios read the same after the sweep. The issue-03 rerun first failed on the stage-1 Sheet, which the claim-test restore had left without a user — the page rendered its not-found state and the probe waited in vain; against the dev account's own Sheet everything passed. That is issue 04's behavior working, not a defect.

- 2026-11-28, the two-axis code review's findings, fixed before the merge. Standards: CONTRIBUTING §5 gains the auth row and the app row's routes; the glossary's word for a user replaced account in the claim and seed scripts; AGENTS.md's phase line updated; the duplicated NotFound type hoisted beside ownedRow; SAVE_FAILED named once in the sheet domain. Spec (the one real finding): getSessionItems is now scoped by the user on the session itself — the base read was guarded only by the pages calling getSession first, a latent leak the review called medium. Also: the dev seed no longer prints its password (RULE-6's letter), the spec's error-mapping line now names the rate-limit and library-code mappings the code had, and issue 03's header criterion now says four screens plus the preview's embedded corner. Declined: a withUser wrapper for the seven `requireUser` openings (the deliberate, documented shape) and renaming requireUser (its docblock says it returns null).
