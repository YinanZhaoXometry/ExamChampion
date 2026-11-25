---
type: epic
title: "Mark the Sheet, bring the shaky ones back"
parent: initiative-exam-champion-stage-1
covers: ["R7"]
sources: []
companions: []
after: ["epic-sheet-print"]
risk: low
refined: false
---

# Mark the Sheet, bring the shaky ones back

## Description

Marking a finished Sheet sets the marked 生字詞 not known and the rest
known; the not-known-only pick view rides on epic 2's picker reading these
states.

## Outcome

Marking a Sheet decides what comes back: the shaky 生字詞 return to the pool,
the solid ones leave it.

## Done when (as far as known; settled at refinement)

- After a Sheet is done, the owner marks the 生字詞 the child still does not
  know, and every other 生字詞 on that Sheet becomes known (RULE-3).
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
