# 03: 每字寫幾遍

**What to build:** the print picker offers 每字寫幾遍 1–5 (default 2) beside
練習種類, shown for a 抄寫 Sheet only (默寫 writes once, from memory).
`sheets.repetitions` (integer, default 2) is fixed at creation with the same
snapshot semantics as `kind`; `createPrintSession` validates 1–5 (recall
forced to 1). Pagination becomes `perPageFor(kind, repetitions)` — the A4
column budget against the block height in mm — and the preview grid drops
its fixed five rows.

Spec: [spec.md](../spec.md) (Implementation decisions, last bullet).

**Status:** done

- [x] `perPageFor` gives {1: 12, 2: 8, 3: 6, 4: 4, 5: 4} for copy and 10 for
      recall, with tests; `layoutSheet` takes the per-page count
- [x] the picker sends the choice; an out-of-range value is refused
- [x] the migration adds the column with its default; existing Sheets read 2
- [x] the preview renders the stored count as practice rows
- [x] typecheck, lint and the unit tests pass

- 2026-12-03, done by the agent session in the worktree. The picker shows
  the 每字寫幾遍 pills (2 遍 default) only under 抄寫 — switching to 默寫
  hides the group and the action stores 1. Migration 0009 adds
  `sheets.repetitions integer DEFAULT 2 NOT NULL`, applied to the dev
  database. Found while verifying: the picker's two floated-legend fieldsets
  squeezed their content to a one-character column (32px labels) — a bug
  already on main, not introduced here; both grids/flex rows now
  `clear-left` and measure 403px/81px.
