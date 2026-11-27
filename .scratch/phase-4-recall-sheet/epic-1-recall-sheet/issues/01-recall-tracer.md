# 01: Recall tracer — kind and hint columns, a 默寫 Sheet prints pinyin and printed hint only

**What to build:** the thinnest recall path. The Sheet's kind (抄寫 by
default, so every Sheet made before opens as 抄寫) and the 生字詞's hint, both
in the schema through one migration; a seeded 默寫 Sheet; and the preview
rendering a 默寫 block — pinyin line, the printed hint (each character a
生字詞 on the Sheet asks for shown as □), four empty 田字格 and no model — so
the browser's print dialog produces a page with pinyin, printed hint and
grids and not one asked character. A 抄寫 Sheet renders and prints as before.

Spec: [spec.md](../spec.md) · UI:
[DESIGN.md](../../../../docs/initiative-exam-champion-stage-2/tickets/epic-recall-sheet/ux-recall-sheet/DESIGN.md)
+ [EXPERIENCE.md](../../../../docs/initiative-exam-champion-stage-2/tickets/epic-recall-sheet/ux-recall-sheet/EXPERIENCE.md)
· IDs: R1, R2 groundwork; RULE-4.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] one migration adds the Sheet's kind (default 抄寫) and the 生字詞's hint (empty by default); a Sheet made before opens and prints as 抄寫
- [ ] the sheet seed can make one 默寫 Sheet whose two 生字詞 carry a hint each, idempotent
- [ ] /print/[id] renders each item of a 默寫 Sheet as a block: pinyin line, printed hint, four empty 田字格, no model
- [ ] in the printed hint every character that any 生字詞 on the Sheet contains shows as □ (學校 → □校); other characters, punctuation and spaces stay
- [ ] printing from the browser yields A4 with pinyin, printed hints and grids only: the hint input, the asked characters and every screen note stay off the paper
- [ ] vitest seam: printedHint (hides across items; walks by character, not UTF-16 unit; an empty hint stays empty)
- [ ] a 抄寫 Sheet previews and prints exactly as before (the phase-2 Done-when still holds)

## Comments
