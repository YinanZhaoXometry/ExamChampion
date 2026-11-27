# 05: Refactor sweep — cleanup only

**What to build:** the closing cleanup pass for the phase: consolidate the
print domain's module boundaries (schema/queries/actions/layout split per
math-champion conventions), pull shared print constants (page geometry) into
one place, tidy the preview components. Scope pushed out of another slice
becomes a new issue. No new behavior.

Spec: [spec.md](../spec.md) · IDs: — (build-quality pass; behavior frozen to
02–04).

**Blocked by:** 02-picker, 03-sheet-layout, 04-pinyin-edit.

**Status:** ready-for-agent

- [ ] all tests still green; no behavior change (Done-when checks of 02–04 still pass)
- [ ] print domain modules match the spec's Implementation Decisions layout
- [ ] page geometry constants defined exactly once
