---
type: epic
title: "The List: enter, see, fix"
parent: initiative-exam-champion-stage-1
covers: ["R1", "R2", "R3"]
sources: []
companions: []
after: []
risk: low
refined: false
---

# The List: enter, see, fix

## Description

The owner enters, corrects and removes 生字詞 and sees them grouped by 年級
with each one's known/not-known state, on the running site. The app scaffold
and deployment come with it as the first stories.

## Outcome

The owner maintains the family's 生字詞 in one place and always sees what is
still not known.

## Done when (as far as known; settled at refinement)

- On the deployed site, the owner adds one 生字詞 with a 年級 and sees it in
  the List.
- Pasting a block creates one entry per 生字詞.
- The List shows the 生字詞 grouped by 年級, each marked known or not known.
- The owner corrects an entry and removes a wrong one, and the List reflects
  both.

## Boundaries

- Sheet compile and print belong to epic-sheet-print.
- Marking belongs to epic-marking-loop.
- This epic owns the 生字詞 record and its state field; only marking changes
  the state after creation.

## References

- parent — docs/initiative-exam-champion-stage-1/initiative-exam-champion-stage-1.md,
  Requirements
