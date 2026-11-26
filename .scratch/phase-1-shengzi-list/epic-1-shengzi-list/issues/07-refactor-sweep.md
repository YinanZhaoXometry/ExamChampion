# 07: Refactor sweep — cleanup only

**What to build:** the closing cleanup pass for the epic, per the slicing
rules (an epic of more than three entries closes with a sweep). Its scope is
set at its start from the deferred review findings of slices 02–06 and the
spec's Testing Decisions: consolidate duplicated dialog logic, pull shared
constants (grade set, state labels) into one place, tidy the list domain's
module boundaries per math-champion conventions. Scope pushed out of another
slice during 02–06 becomes a new issue, not part of this sweep. No new user
behavior.

Spec: [spec.md](../spec.md) · IDs: — (build-quality pass; behavior frozen to
slices 02–06).

**Blocked by:** 02-add-single, 03-paste-batch, 04-list-view, 05-filters,
06-edit-remove.

**Status:** ready-for-agent

- [x] all tests still green after the sweep; no behavior change (Done-when checks of 02–06 still pass)
- [x] duplicated logic consolidated; grade set and state labels defined exactly once
- [x] module layout matches the spec's Implementation Decisions (feature owns schema, queries, actions)
