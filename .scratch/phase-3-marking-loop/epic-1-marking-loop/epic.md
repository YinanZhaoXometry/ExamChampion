# Epic 1 — Mark the Sheet (phase-3-marking-loop)

Spec: [spec.md](spec.md) · BMad epic:
[docs/initiative-exam-champion-stage-1/tickets/epic-marking-loop/epic-marking-loop.md](../../docs/initiative-exam-champion-stage-1/tickets/epic-marking-loop/epic-marking-loop.md)
· UI contract:
[ux-marking-loop/DESIGN.md](../../docs/initiative-exam-champion-stage-1/tickets/epic-marking-loop/ux-marking-loop/DESIGN.md)
and
[EXPERIENCE.md](../../docs/initiative-exam-champion-stage-1/tickets/epic-marking-loop/ux-marking-loop/EXPERIENCE.md)

## Slices

| # | Slice | Delivers | Blocked by | Status | Parallelizable |
|---|---|---|---|---|---|
| 01 | marking-tracer | Sessions list, marking view rendering the sheet's items, tap-to-mark client state, applyMarking pure seam | — | ✅ done | no |
| 02 | complete-marking | 完成批改 confirm → RULE-3 applied (tapped → not_known, rest → known), session 已批改, read-only after | 01 | ✅ done | no |
| 03 | refactor-sweep | Cleanup only, waits on 01–02 | 01–02 | ✅ done | no |

## Status overview

Nothing started. Depends on phase-2 tables (`print_sessions`/items) merged
on `main`.

## Done when (epic level, from the BMad epic)

- After a Sheet is done, marking sets the tapped 生字詞 not known and the
  rest known (RULE-3).
- The List shows the new states without a reload trick.
- The next Batch pick offers exactly the not-known ones.
