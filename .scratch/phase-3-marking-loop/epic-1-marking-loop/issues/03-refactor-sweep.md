# 03: Refactor sweep — cleanup only

**What to build:** the closing cleanup pass for the phase: marking module
boundaries (actions/queries/components split per math-champion
conventions), shared marking constants, tidy the marking view components.
Scope pushed out of another slice becomes a new issue. No new behavior.

Spec: [spec.md](../spec.md) · IDs: — (build-quality pass; behavior frozen to
01–02).

**Blocked by:** 01-marking-tracer, 02-complete-marking.

**Status:** ready-for-agent

- [x] all tests still green; no behavior change (Done-when checks of 01–02 still pass)
- [x] marking modules match the spec's Implementation Decisions layout
- [x] no duplicated constants or markup across the marking views

## Comments

- 2026-11-27, done by the agent session; pre-merge review caught the critical id-mismatch (session-item ids are not 生字詞 ids) — fixed to match by unique text; real state badges on marked sessions; grade chips on the list; idempotent marking.
