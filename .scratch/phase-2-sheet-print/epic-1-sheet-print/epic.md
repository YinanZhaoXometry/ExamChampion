# Epic 1 — Pick a Batch, print a Sheet (phase-2-sheet-print)

Spec: [spec.md](spec.md) · BMad epic:
[docs/initiative-exam-champion-stage-1/tickets/epic-sheet-print/epic-sheet-print.md](../../docs/initiative-exam-champion-stage-1/tickets/epic-sheet-print/epic-sheet-print.md)
· UI contract:
[ux-sheet-print/DESIGN.md](../../docs/initiative-exam-champion-stage-1/tickets/epic-sheet-print/ux-sheet-print/DESIGN.md)
and
[EXPERIENCE.md](../../docs/initiative-exam-champion-stage-1/tickets/epic-sheet-print/ux-sheet-print/EXPERIENCE.md)

## Slices

| # | Slice | Delivers | Blocked by | Status | Parallelizable |
|---|---|---|---|---|---|
| 01 | sheet-tracer | Sessions schema, seeded session, /print/[id] renders one block with 田字格 + pinyin, browser print works | — | ⬜ todo | no |
| 02 | picker | /print: not-known checkbox rows by 年級, live count, 生成 creates the session (pinyin-pro filled) and opens the preview | 01 | ⬜ todo | no |
| 03 | sheet-layout | layoutSheet pure pagination (2×5 per A4), full print CSS, multi-page preview | 01 | ⬜ todo | ⧉ with 02 |
| 04 | pinyin-edit | pinyin editable per block on the preview, persisted to the session item | 01 | ⬜ todo | ⧉ with 02 |
| 05 | refactor-sweep | Cleanup only, waits on 02–04 | 02–04 | ⬜ todo | no |

## Status overview

Nothing started. Depends on phase-1 tables on `main` (merged). OQ-4 stopgap:
system Kai for the model character; OQ-4 stays open.

## Done when (epic level, from the BMad epic)

- About 20 not-known 生字詞 compile into a printable Sheet with a grid and
  pinyin each.
- Pinyin is correctable before printing.
- The Sheet prints from the browser with the grids intact on A4.
