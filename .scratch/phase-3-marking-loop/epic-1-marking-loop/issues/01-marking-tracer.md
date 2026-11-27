# 01: Marking tracer — sessions list, marking view, applyMarking seam

**What to build:** the thin marking path: the `marked` status value added to
the session enum (schema + migration), `/marking` listing sessions (date,
grade chip, 共 N 個, status badge) with an empty state, `/marking/[id]`
rendering the sheet's items as tap rows (tapped = danger-tinted 仍未會), the
pure `applyMarking(items, tappedIds)` seam with tests, and the sticky bar
counting 已標記未會 N 個 (aria-live). No apply yet — slice 02.

Spec: [spec.md](../spec.md) · UI:
[DESIGN.md](../../../docs/initiative-exam-champion-stage-1/tickets/epic-marking-loop/ux-marking-loop/DESIGN.md)
+ [EXPERIENCE.md](../../../docs/initiative-exam-champion-stage-1/tickets/epic-marking-loop/ux-marking-loop/EXPERIENCE.md)
· IDs: R1 (parent R7), RULE-3.

**Blocked by:** None (phase-2 tables are on `main`).

**Status:** ready-for-agent

- [x] /marking lists sessions with date, grade chip, count, status badge; empty state points to the picker
- [x] /marking/[id] renders the session's items as tap rows; tap toggles the danger state
- [x] applyMarking: tapped → not_known set, others → known set; idempotent; unknown tapped ids ignored; empty taps → all known
- [x] sticky marking bar counts via aria-live
- [x] unit tests at the seam: applyMarking partition + idempotence + empty taps

## Comments

- 2026-11-27, done by the agent session; pre-merge review caught the critical id-mismatch (session-item ids are not 生字詞 ids) — fixed to match by unique text; real state badges on marked sessions; grade chips on the list; idempotent marking.
