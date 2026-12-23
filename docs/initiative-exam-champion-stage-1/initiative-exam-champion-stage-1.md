---
type: initiative
title: "Exam Champion stage 1 — the 生字詞 practice loop works end to end on paper"
sources: ["docs/prd-exam-champion/prd-exam-champion.md", "docs/brief-exam-champion/brief-exam-champion.md"]
companions: []
after: []
risk: low
---

# Exam Champion stage 1 — the 生字詞 practice loop works end to end on paper

## Description

When done, the owner keeps the family's 生字詞 in one List, prints copy
Sheets of the ones not known, and marks each Sheet after the child has
written it, so the shaky ones come back — the loop of PRD UJ-1, built for
the case the brief makes. The child, Primary 3, only ever writes on paper.

## Outcome

The owner's child stops losing marks on 生字詞 already practised: marks lost
at school on 生字詞 marked known on a Sheet fall to none (PRD SM-1).

## Requirements

1. **R1 (FR-1):** The owner can add a 生字詞 to the List by hand — one at a
   time or pasted as a block — and file it under a 年級. No photo
   recognition, no file import.
2. **R2 (FR-2):** The owner can see the List grouped by 年級, every 生字詞
   shown known or not known.
3. **R3 (FR-3):** The owner can correct or remove a 生字詞 in the List.
4. **R4 (FR-4):** The owner can pick any not-known 生字詞 into a Batch, the
   not-known ones visible while picking; 20 is the owner's example size.
5. **R5 (FR-5):** The owner can have a Batch compiled into a printable Sheet
   with a writing grid and Hanyu Pinyin for each 生字詞, the pinyin filled in
   by the app and correctable before printing.
6. **R6 (FR-6):** The owner can choose the kind of Sheet, copy or recall.
7. **R7 (FR-7):** After a Sheet is done, the owner can mark the 生字詞 the
   child still does not know; every other 生字詞 on that Sheet becomes
   known.

## Constraints

- In this stage, the child never uses the app or looks at a screen for it
  (RULE-1).
- All text the app shows and prints is Traditional Chinese (RULE-2).
- Every 生字詞 is known or not known; unmarked on a marked Sheet becomes
  known, marked becomes not known (RULE-3).
- Build on what math-champion already has where it fits, so nothing is
  rebuilt from zero (PRD, Decisions).

## Done when

- A copy Sheet compiled from about 20 not-known 生字詞 prints with a writing
  grid and its pinyin for each (FR-4, FR-5).
- Marking the Sheet after practice moves the states per RULE-3, and the List
  shows each 生字詞's state (FR-2, FR-7).
- The still-not-known 生字詞 can be picked into the next Batch without
  retyping anything (FR-4).
- Nothing in the flow asks the child to use a screen (RULE-1).
- At the next 默書 or exam, marks lost on 生字詞 marked known on a Sheet can
  be counted from the graded paper (SM-1).

## Boundaries

- No practice on a screen and no login for the child (owner, 2026-11-25).
- Remembering 生字詞 only: no other part of 语文, no other subject, this
  stage (owner, 2026-11-25).
- No sound or speech, no Cantonese romanization, no stroke-order animation,
  no preloaded official character list; nothing stored about the child
  beyond the List (accepted by the owner, 2026-11-25).
- The recall kind of Sheet (FR-6) ships in the version after the first;
  OQ-1 and OQ-2 stay open (owner, 2026-11-25).
- math-champion is consumed, not owned: reused where it fits, never modified
  in this stage (PRD, Decisions).
- The first version has a single owner; multi-user login is a later
  version's direction (OQ-7).
- No date is set for the first version.

## References

- prd — docs/prd-exam-champion/prd-exam-champion.md, Requirements; Rules;
  Non-goals; MVP scope; Decisions; Open questions
- brief — docs/brief-exam-champion/brief-exam-champion.md, Problem;
  Solution; Assumptions; Open questions

## Notes

- Open question: OQ-1 — can this child read pinyin well enough for a recall
  Sheet; depends on 普教中 or 粵教中, unsaid. Owner waits; needed before the
  recall Sheet is built; blocks FR-6.
- Open question: OQ-2 — on a recall Sheet, what tells the child which
  character to write when one pinyin matches many; needed before the recall
  Sheet is built; blocks FR-6.
- Open question: OQ-3 — after how many school checks with marks lost on
  known 生字詞 does the owner stop; owner; needed before the first Sheet is
  used; blocks SM-1.
- Open question: OQ-4 — which Hong Kong glyph forms must the printed Sheet
  and the entered 生字詞 follow; owner; needed before entry and Sheet layout;
  blocks FR-1 and FR-5. (Answered 2026-12-23 by the owner — phase 16:
  自由香港楷書; see the PRD's Open questions.)
- Open question: OQ-6 — why build this rather than an existing app, and how
  the child practises at home now; owner; blocks nothing.
- Open question: OQ-7 — multi-user shape: one login per family or per child
  (parent-operated), and families seeing only their own List; owner; needed
  before accounts are designed in the later version.
- Decision: the recall kind of Sheet ships in the version after the first
  (owner accepted the recommendation, 2026-11-25).
- 2026-11-27: R6 (FR-6), the recall kind of Sheet, is realized by the
  stage-2 initiative (`docs/initiative-exam-champion-stage-2/`, its R1 in
  epic-recall-sheet), on coach defaults tagged in its PRD. OQ-1, OQ-2 and
  OQ-7 are taken up there; OQ-1 stays the owner's.
