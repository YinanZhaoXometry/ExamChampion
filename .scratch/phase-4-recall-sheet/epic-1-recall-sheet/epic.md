# Epic 1 — Write from memory: the recall Sheet (phase-4-recall-sheet)

Spec: [spec.md](spec.md) · BMad epic:
[epic-recall-sheet.md](../../../docs/initiative-exam-champion-stage-2/tickets/epic-recall-sheet/epic-recall-sheet.md)
· UI contract:
[ux-recall-sheet/DESIGN.md](../../../docs/initiative-exam-champion-stage-2/tickets/epic-recall-sheet/ux-recall-sheet/DESIGN.md)
and
[EXPERIENCE.md](../../../docs/initiative-exam-champion-stage-2/tickets/epic-recall-sheet/ux-recall-sheet/EXPERIENCE.md)

## Slices

| # | Slice | Delivers | Blocked by | Status | Parallelizable |
|---|---|---|---|---|---|
| 01 | recall-tracer | The Sheet's kind and the 生字詞's hint in the schema; a seeded 默寫 Sheet renders pinyin + printed hint (asked characters as □) + four empty grids and prints with no asked character | — | ✅ done | no |
| 02 | kind-picker | 練習種類 switch on the picker (抄寫 by default), the kind stored on the Sheet, kind chip on the sessions list and the marking view | 01 | ✅ done | no |
| 03 | hint-edit | 提示 field in 單個錄入 (add and edit); hint input on the 默寫 preview saving to the 生字詞; printed-form note; the 20-character cap | 01 | ✅ done | no |
| 04 | prompt-flags | 單字未有提示 and 提示遮掉後沒有字, live while typing, never printed; the owner's on-screen reference label | 03 | ✅ done | no |
| 05 | refactor-sweep | Cleanup only, waits on 01–04 | 01–04 | ✅ done | no |

## Status overview

All five issues are done, the two-axis code review's findings are fixed, and the phase is merged on `main` (2026-11-27, merge commit `1ba2467`); the worktree and branch are gone. Verified over HTTP, on paper (the page printed to PDF from headless Chrome) and in headless Chrome. The epic's "deployed site" checks ran on the local build and run again once the site is deployed.
The slices touch the same schema, preview and actions, so they run in order:
01 is the tracer bullet, 02 and 03 each add one path through it, 04 rides on
03's input.

## Done when (epic level, from the BMad epic)

- A user picks a Batch of not-known 生字詞, chooses 默寫, and the preview
  shows pinyin and hint but no characters, the single characters without a
  hint pointed out.
- The printed 默寫 Sheet gives pinyin and hint above four empty grids, and no
  character that a 生字詞 on it asks for.
- A hint given from the List or the preview is on the 生字詞 for the next
  Sheet.
- A 默寫 Sheet marks as a 抄寫 Sheet does; a 抄寫 Sheet is unchanged.
