---
type: epic
title: "The List: enter, see, fix"
parent: initiative-exam-champion-stage-1
covers: ["R1", "R2", "R3"]
sources: []
companions: ["docs/initiative-exam-champion-stage-1/tickets/epic-shengzi-list/ux-shengzi-list/DESIGN.md", "docs/initiative-exam-champion-stage-1/tickets/epic-shengzi-list/ux-shengzi-list/EXPERIENCE.md"]
after: []
risk: low
refined: true
---

# The List: enter, see, fix

## Description

The owner enters, corrects and removes 生字詞 and sees them grouped by 年級
with each one's known/not-known state, on the running site. The app scaffold
and deployment come with it as the first stories.

## Outcome

The owner maintains the family's 生字詞 in one place and always sees what is
still not known.

## Requirements

1. **R1 (parent R1).** The owner can add a 生字詞 to the List by hand — one
   at a time or pasted as a block — and file it under a 年級. No photo
   recognition, no file import.
2. **R2 (parent R2).** The owner can see the List grouped by 年級, every
   生字詞 shown known or not known.
3. **R3 (parent R3).** The owner can correct or remove a 生字詞 in the List.

## Constraints

- In this stage, the child never uses the app or looks at a screen for it
  (RULE-1).
- All text the app shows is Traditional Chinese (RULE-2).
- Every 生字詞 is known or not known (RULE-3); a freshly entered one starts
  not known (epic decision, 2026-11-26).
- Grades are the fixed set 小一 to 小六 (epic decision, 2026-11-26).
- No login in the first version; single owner (epic decision, 2026-11-26;
  multi-user is OQ-7, a later version).
- The visual identity and behavior of this screen are the two spine
  companions; they win on conflict with any mock.

## Done when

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
- design — docs/initiative-exam-champion-stage-1/tickets/epic-shengzi-list/ux-shengzi-list/DESIGN.md
- experience — docs/initiative-exam-champion-stage-1/tickets/epic-shengzi-list/ux-shengzi-list/EXPERIENCE.md

## Notes

- Open question: OQ-4 — which Hong Kong glyph forms the entered 生字詞
  follow; gates entry (this epic) and the Sheet layout (epic-sheet-print);
  answer before entry stories are built. (Answered 2026-12-23 by the owner —
  phase 16: 自由香港楷書 for the model character.)
- Decision: the architecture spine run was declined by the owner
  (2026-11-26); the stack decision (math-champion's, epic decision in this
  epic's memlog) lands as this epic's first build story.
- Decision: the five refinement picks (stack, grades, paste format, initial
  state, no login) were accepted by the owner with 不跑 on 2026-11-26 and
  live in this epic's memlog.
