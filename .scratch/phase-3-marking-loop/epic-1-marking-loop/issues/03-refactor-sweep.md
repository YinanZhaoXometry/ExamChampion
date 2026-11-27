# 03: Refactor sweep — cleanup only

**What to build:** the closing cleanup pass for the phase: marking module
boundaries (actions/queries/components split per math-champion
conventions), shared marking constants, tidy the marking view components.
Scope pushed out of another slice becomes a new issue. No new behavior.

Spec: [spec.md](../spec.md) · IDs: — (build-quality pass; behavior frozen to
01–02).

**Blocked by:** 01-marking-tracer, 02-complete-marking.

**Status:** ready-for-agent

- [ ] all tests still green; no behavior change (Done-when checks of 01–02 still pass)
- [ ] marking modules match the spec's Implementation Decisions layout
- [ ] no duplicated constants or markup across the marking views
