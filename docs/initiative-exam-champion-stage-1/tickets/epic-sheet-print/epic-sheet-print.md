---
type: epic
title: "Pick a Batch, print a Sheet"
parent: initiative-exam-champion-stage-1
covers: ["R4", "R5"]
sources: []
companions: ["docs/initiative-exam-champion-stage-1/tickets/epic-sheet-print/ux-sheet-print/DESIGN.md", "docs/initiative-exam-champion-stage-1/tickets/epic-sheet-print/ux-sheet-print/EXPERIENCE.md"]
after: ["epic-shengzi-list"]
risk: medium
refined: true
---

# Pick a Batch, print a Sheet

## Description

The owner picks about 20 not-known 生字詞 and prints a copy Sheet with
writing grids and Hanyu Pinyin. The recall kind waits for OQ-1 and OQ-2
(version after).

## Outcome

Practice happens on paper: the owner prints a copy Sheet of the not-known
生字詞, grids and pinyin ready, without retyping anything.

## Requirements

1. **R1 (parent R4).** The owner can pick any not-known 生字詞 into a Batch,
   the not-known ones visible while picking; 20 is the owner's example size.
2. **R2 (parent R5).** The owner can have a Batch compiled into a printable
   Sheet with writing grids and Hanyu Pinyin for each 生字詞, the pinyin
   filled in by the app and correctable before printing.

## Constraints

- In this stage, the child never uses the app or looks at a screen for it
  (RULE-1).
- All text shown and printed is Traditional Chinese (RULE-2).
- Copy kind only in this version; the recall kind ships in the version after
  and is gated by OQ-1 and OQ-2 (owner decision, 2026-11-25).
- The Sheet prints from the browser; server-side PDF is built only if that
  proves insufficient (epic decision, 2026-11-26, following the
  math-champion lesson).

## Done when

- From the deployed site, the owner picks the not-known 生字詞 into a Batch,
  about 20.
- The app compiles the Batch into a printable copy Sheet: a writing grid and
  the pinyin for each 生字詞, pinyin correctable before printing.
- The Sheet prints from the browser with the grids intact on A4.

## Boundaries

- Entering and editing 生字詞 belong to epic-shengzi-list.
- Marking a Sheet belongs to epic-marking-loop.
- The recall kind of Sheet is out of this epic and this version (OQ-1, OQ-2).
- Nothing in the flow puts the child on a screen (RULE-1).

## References

- parent — docs/initiative-exam-champion-stage-1/initiative-exam-champion-stage-1.md,
  Requirements
- design — docs/initiative-exam-champion-stage-1/tickets/epic-sheet-print/ux-sheet-print/DESIGN.md
- experience — docs/initiative-exam-champion-stage-1/tickets/epic-sheet-print/ux-sheet-print/EXPERIENCE.md

## Notes

- Open question: OQ-4 — which Hong Kong glyph forms the printed Sheet
  follows; gates the Sheet layout; answer before stories are built. The UX
  run's stopgap: system Kai for the model character (OQ-4 stays open; swap
  to 自由香港楷書 if EDB forms are demanded). (Answered 2026-12-23 by the
  owner — phase 16: 自由香港楷書, the swap the stopgap named.)
- Unknown: a UX run for the picker and the print view is still needed before
  stories; it lands beside this ticket like epic 1's. (Resolved 2026-11-27:
  ux-sheet-print/ written and adopted; the OQ-4 stopgap above covers the
  glyph half.)
