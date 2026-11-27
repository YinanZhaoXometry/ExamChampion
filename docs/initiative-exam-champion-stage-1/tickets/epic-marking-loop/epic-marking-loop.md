---
type: epic
title: "Mark the Sheet, bring the shaky ones back"
parent: initiative-exam-champion-stage-1
covers: ["R7"]
sources: []
companions: ["docs/initiative-exam-champion-stage-1/tickets/epic-marking-loop/ux-marking-loop/DESIGN.md", "docs/initiative-exam-champion-stage-1/tickets/epic-marking-loop/ux-marking-loop/EXPERIENCE.md"]
after: ["epic-sheet-print"]
risk: low
refined: true
---

# Mark the Sheet, bring the shaky ones back

## Description

Marking a finished Sheet sets the marked 生字詞 not known and the rest
known; the not-known-only pick view rides on epic 2's picker reading these
states.

## Outcome

Marking a Sheet decides what comes back: the shaky 生字詞 return to the pool,
the solid ones leave it.

## Requirements

1. **R1 (parent R7).** After a Sheet is done, the owner can mark the 生字詞
   the child still does not know; every other 生字詞 on that Sheet becomes
   known.

## Constraints

- In this stage, the child never uses the app or looks at a screen for it
  (RULE-1).
- State changes follow RULE-3 exactly: marked becomes not known, unmarked on
  a marked Sheet becomes known.
- This epic only reads epic 2's Batch and Sheet records; the pick view stays
  epic-sheet-print's.

## Done when

- On the deployed site, after a Sheet is done, the owner marks the 生字詞 the
  child still does not know, and every other 生字詞 on that Sheet becomes
  known (RULE-3).
- The List shows the new states without a reload trick.
- The next Batch pick offers exactly the not-known ones.

## Boundaries

- Entering 生字詞 belongs to epic-shengzi-list.
- Compiling and printing the Sheet belong to epic-sheet-print; this epic only
  reads its Batch and Sheet records.
- The pick view itself is epic-sheet-print's; this epic delivers the states
  it filters on.

## References

- parent — docs/initiative-exam-champion-stage-1/initiative-exam-champion-stage-1.md,
  Requirements
- design — docs/initiative-exam-champion-stage-1/tickets/epic-marking-loop/ux-marking-loop/DESIGN.md
- experience — docs/initiative-exam-champion-stage-1/tickets/epic-marking-loop/ux-marking-loop/EXPERIENCE.md

## Notes

- Unknown: a UX run for the marking screen is still needed before stories.
  (Resolved 2026-11-27: ux-marking-loop/ written and adopted.)
