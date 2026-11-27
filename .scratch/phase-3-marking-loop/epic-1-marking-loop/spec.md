Status: ready-for-agent

# Phase 3 · Epic 1 — Mark the Sheet (spec)

Sources: BMad epic
`docs/initiative-exam-champion-stage-1/tickets/epic-marking-loop/epic-marking-loop.md`
(parent R7 → FR-7), its UX spines `.../ux-marking-loop/DESIGN.md` and
`EXPERIENCE.md` (status final), the PRD (FR-7, RULE-3), and the phase-2
schema it reads (print sessions + items).

## Problem Statement

After the child finishes a printed sheet, someone has to remember which
生字詞 he got wrong. Nothing marks the practice result back into the ledger,
so the shaky 生字詞 do not reliably come back and the mastered ones keep
reprinting.

## Solution

A marking flow over each printed session: the session list (`/marking`) and
a marking view (`/marking/[id]`) where the owner taps the 生字詞 the child
still got wrong, confirms 完成批改, and the app applies the rule — tapped
items' 生字詞 become not_known, every other item on the sheet becomes known,
and the session is marked as done. The picker (phase 2) then offers exactly
the not-known ones.

## User Stories

1. As the owner, I want to see every printed session with date, 年級, count and status (待批改/已批改), so that I know which sheet still needs marking. (R1)
2. As the owner, I want to open a 待批改 session and see every printed 生字詞, so that I can compare with the child's paper. (R1)
3. As the owner, I want to tap the 生字詞 the child still got wrong, so that marking is one gesture per wrong word. (R1)
4. As the owner, I want to untap before finishing, so that a mis-tap costs nothing.
5. As the owner, I want a confirmation before 完成批改, so that flipping fifteen words to 已會 never happens by accident. (R1, RULE-3)
6. As the owner, I want the 生字詞 states to follow exactly RULE-3 — tapped → not_known, everything else on the sheet → known — so that the ledger always reflects the last marking. (RULE-3)
7. As the owner, I want an already-已批改 session to open read-only, so that I can review what was marked without risking a change. (R1)
8. As the owner, I want the marking to work on my phone, so that I can mark at the kitchen table. (R1)
9. As the owner, I want an empty session list to point me to the picker, so that an empty screen tells me what to do.

## Implementation Decisions

- **Schema** — phase 2's `print_sessions` gains a `marked` status value (the
  status enum becomes `printed`/`marked`); marking sets it and stamps
  `marked_at`. Items are unchanged — the session snapshots what was printed.
- **RULE-3 application** — a pure `applyMarking(items, tappedIds)` in the
  sheet domain: returns which items become not_known and which become known.
  The server action applies it to the 生字詞 table and sets the session to
  `marked`. Idempotent per session: running it twice with the same taps sets
  the same states.
- **Routes** — `/marking` (sessions list), `/marking/[id]` (marking view,
  read-only when already marked). The list header gains a 批改 link.
- **Modules** — marking actions live in the sheet domain (they operate on
  sessions); the 生字詞 state writes go through the list domain's table. No
  new tables.

## Testing Decisions

- **Seam** — `applyMarking` (pure): tapped/not-tapped partition, idempotence, empty taps (all become known), unknown tapped ids ignored.
- **Prior art** — the list and sheet domains' tests: vitest, node, pure functions beside the feature.

## Out of Scope

- Marking anything other than a printed session's items (no free-form
  marking from the List; RULE-3 has one entry point).
- Editing a marked session (a mis-mark is repaired by re-printing the batch
  and marking again — the owner's own call, not a feature).
- Any pinyin/print concerns (phase 2's).

## Further Notes

- The List shows the flipped states immediately after marking (it reads the
  same table).
- OQ-3 (the stop-rule number) remains open and unblocking; it concerns when
  the owner changes approach, not this build.
