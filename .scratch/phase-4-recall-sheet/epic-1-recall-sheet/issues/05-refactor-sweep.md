# 05: Refactor sweep — cleanup only

**What to build:** the closing cleanup pass for the phase. One block shell
shared by the two kinds instead of two page layouts; the kind labels, the
flag strings and the hint cap each defined once; dead imports and duplicated
markup gone from the preview, the picker and the marking view. Scope pushed
out of another slice becomes a new issue. No new behavior.

Spec: [spec.md](../spec.md) · IDs: — (build-quality pass; behavior frozen to
01–04).

**Blocked by:** 01-recall-tracer, 02-kind-picker, 03-hint-edit, 04-prompt-flags.

**Status:** ready-for-agent

- [x] all tests still green and typecheck and lint clean; no behavior change (the Done-when checks of 01–04 still hold)
- [x] the 抄寫 and 默寫 previews render through one block shell, differing only in what each block shows
- [x] the kind labels, the flag strings and the hint cap are each defined exactly once
- [x] no unused import or dead branch remains in the files this phase touched

## Comments


- 2026-11-27, done by the agent session. One block shell: the preview maps every block through one wrapper to `CopyBlock` or `RecallBlock`, and both use one `GridRow` and one `SaveStatus`. The kind labels with their switch notes, the two flag strings and the hint cap with its message are each defined once (the cap moved to the list domain's constants). The unused `asc` import is gone and lint is clean with no warning. No behavior change: the issue-02 and issue-04 browser scenarios were rerun after the sweep and read the same, the printed Sheet included.
