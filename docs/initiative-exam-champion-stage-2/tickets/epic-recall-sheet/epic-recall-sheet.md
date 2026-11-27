---
type: epic
title: "Write from memory: the recall Sheet"
parent: initiative-exam-champion-stage-2
covers: ["R1", "R2", "R3", "R4"]
sources: []
companions: ["docs/initiative-exam-champion-stage-2/tickets/epic-recall-sheet/ux-recall-sheet/DESIGN.md", "docs/initiative-exam-champion-stage-2/tickets/epic-recall-sheet/ux-recall-sheet/EXPERIENCE.md", "docs/initiative-exam-champion-stage-1/tickets/epic-sheet-print/ux-sheet-print/DESIGN.md", "docs/initiative-exam-champion-stage-1/tickets/epic-sheet-print/ux-sheet-print/EXPERIENCE.md", "docs/initiative-exam-champion-stage-1/tickets/epic-marking-loop/ux-marking-loop/EXPERIENCE.md", "docs/initiative-exam-champion-stage-1/tickets/epic-shengzi-list/ux-shengzi-list/EXPERIENCE.md"]
after: []
status: in-progress
risk: medium
refined: true
---

# Write from memory: the recall Sheet

## Description

A user picks a Batch of not-known 生字詞, chooses the recall kind, and prints
a Sheet that asks the child to write each one from memory: its pinyin and its
hint, never its characters. Before printing, the preview shows each 生字詞 as
the child will see it and points out single characters that have no hint; the
user gives hints from the List or right there. Marking does not change.
Every record and screen this epic adds gets its user in epic-users, which
waits on it.

## Outcome

The child practises writing 生字詞 with nothing to copy, the way a 默書 and
an exam ask, inside the marking loop stage 1 built.

## Requirements

1. **R1 (parent R1).** A user can choose the kind of Sheet when having a
   Batch compiled: copy or recall.
2. **R2 (parent R2).** A user can have a Batch compiled into a recall Sheet
   with writing grids for each 生字詞, its pinyin (filled in by the app,
   correctable before printing) and its hint when it has one.
3. **R3 (parent R3).** A user can give a 生字詞 a hint, change it and clear
   it, from the List or from a recall Sheet's preview. The hint stays on the
   生字詞; on a recall Sheet it prints with every character hidden that a
   生字詞 on that Sheet asks the child to write.
4. **R4 (parent R4).** Before printing a recall Sheet, a user sees each 生字詞
   as the child will see it, and the app points out the single characters
   among them that have no hint.

## Constraints

- A recall Sheet never prints a character that a 生字詞 on it asks the child
  to write: not in the 生字詞, not in its hint, not in another 生字詞's hint
  (RULE-4).
- The child never uses the app or looks at a screen for it (RULE-1); all text
  shown and printed is Traditional Chinese (RULE-2).
- One kind per Sheet and no third kind (FR-8); a copy Sheet prints as it
  does now (stage-2 PRD, Change boundary).
- No built-in hints: a hint is the user's own text (stage-2 PRD, Non-goals).
- The Sheet prints from the browser; server-side PDF only if that proves
  insufficient (stage-1 epic decision, 2026-11-26).

## Done when

Each check names the deployed site; until it is deployed it runs on the local
build (the initiative's Notes).

- On the deployed site, a user picks a Batch of not-known 生字詞, chooses
  默寫, and the preview shows each 生字詞's pinyin and hint but no characters,
  with 單字未有提示 on every single character without a hint.
- The printed recall Sheet gives, for each 生字詞, its pinyin and its hint
  above four empty writing grids, and no character that a 生字詞 on it asks
  for: a hint shows □ where such a character was typed.
- A hint given, changed or cleared in the List's 單個錄入 dialog or on the
  preview is what the next Sheet prints.
- A recall Sheet lists on /marking with its kind chip and marks as a copy
  Sheet does.
- A copy Sheet, a new one and one made in stage 1, previews, prints and
  marks as before.

## Boundaries

- The text and 年級 of a 生字詞 belong to stage 1 (epic-shengzi-list); this
  epic adds only the hint, as one more field of its dialog.
- Marking belongs to stage 1 (epic-marking-loop); its behaviour does not
  change. Its two screens gain only the read-only kind chip.
- Sign-in and users belong to epic-users, which gives this epic's records
  and screens their user.
- No built-in hints, no Sheet that mixes the two kinds, no third kind.

## References

- parent — docs/initiative-exam-champion-stage-2/initiative-exam-champion-stage-2.md,
  Requirements R1 to R4; Constraints; Boundaries
- design — docs/initiative-exam-champion-stage-2/tickets/epic-recall-sheet/ux-recall-sheet/DESIGN.md
- experience — docs/initiative-exam-champion-stage-2/tickets/epic-recall-sheet/ux-recall-sheet/EXPERIENCE.md

## Notes

- Open question: stage-1 OQ-1 — can this child read pinyin well enough for a
  recall Sheet; only the owner knows; needed before the first recall Sheet
  is used; this epic is built on the default that he can.
- Assumption: the UX labels 抄寫 and 默寫; four empty grids in a recall
  block; the flag wording 單字未有提示 and 提示遮掉後沒有字; a hint capped at
  20 characters; no hint shown on a List row (ux-recall-sheet memlog).
- Decision: 2026-11-27, tracer path: the 練習種類 switch on the picker → a
  Sheet record carrying its kind → the recall preview (pinyin, hint, empty
  grids) → print. The leaf slices are cut by the Matt Pocock pipeline under
  `.scratch/`, per the stage-1 scope ruling.
- Decision: 2026-11-27, RULE-4 holds by construction: the printed form of a
  hint replaces, with □, every character that any 生字詞 on the Sheet
  contains. A hint that hides to nothing is flagged on the preview, not
  refused.
- Decision: 2026-11-27, Sheets made before this stage are copy (抄寫).
- Decision: 2026-11-27, the printed hint is a computed static text, never the
  hint input's own value: a browser prints an input's raw value, which would
  put the asked characters on paper. The input stays off the paper.
- Decision: 2026-11-27, a 默寫 block shows the 生字詞 itself in faint text on
  screen only, so the user knows which character a prompt is for. FR-11's "as
  the child will see it" governs the prompt and what prints, not this label;
  an amendment to ux-recall-sheet, logged there.
