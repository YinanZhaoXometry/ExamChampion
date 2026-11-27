# 02: Complete marking — 完成批改 applies RULE-3

**What to build:** ✅ 完成批改 in the sticky bar: confirm (完成後其餘 N2 個將標記為已會，確定？ via window.confirm), then a server action applies
`applyMarking` — tapped items' 生字詞 become not_known, every other session
item's 生字詞 becomes known — and sets the session to `marked` with
`marked_at`. The view re-renders read-only (rows show final badges 已會/未會,
已批改於 date, bar hidden, 返回字庫 link). Saving reads 批改中…; a failure
keeps the taps and errors inline; retry is safe (idempotent).

Spec: [spec.md](../spec.md) (Implementation Decisions: RULE-3 application) ·
UI: UX spines Component Patterns (marking bar, confirm), State Patterns, Flow
1 · IDs: R1 (parent R7), RULE-3.

**Blocked by:** 01-marking-tracer.

**Status:** ready-for-agent

- [x] 完成批改 with 3 of 18 tapped: those 3 生字詞 become not_known, the other 15 known, session marked with marked_at
- [x] re-opening a marked session is read-only (no toggles, 已批改於 date)
- [x] confirm is mandatory; cancel returns to marking with taps intact
- [x] the List reflects the new states (shared table); the phase-2 picker then offers exactly the not-known ones
- [x] retry after a failure is safe (states are set, not incremented)

## Comments

- 2026-11-27, done by the agent session; pre-merge review caught the critical id-mismatch (session-item ids are not 生字詞 ids) — fixed to match by unique text; real state badges on marked sessions; grade chips on the list; idempotent marking.
