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

- [x] one migration adds the Sheet's kind (default 抄寫) and the 生字詞's hint (empty by default); a Sheet made before opens and prints as 抄寫
- [x] the sheet seed can make one 默寫 Sheet whose two 生字詞 carry a hint each, idempotent
- [x] /print/[id] renders each item of a 默寫 Sheet as a block: pinyin line, printed hint, four empty 田字格, no model
- [x] in the printed hint every character that any 生字詞 on the Sheet contains shows as □ (學校 → □校); other characters, punctuation and spaces stay
- [x] printing from the browser yields A4 with pinyin, printed hints and grids only: the hint input, the asked characters and every screen note stay off the paper
- [x] vitest seam: printedHint (hides across items; walks by character, not UTF-16 unit; an empty hint stays empty)
- [x] a 抄寫 Sheet previews and prints exactly as before (the phase-2 Done-when still holds)

## Comments


- 2026-11-27, done by the agent session in the phase-4 worktree. Migration `0003_recall_sheet` (enum `sheet_kind`, `print_sessions.kind` default copy, `shengzi.hint` default empty) applied to the local dev database; the one Sheet made before it reads as 抄寫. Verified over HTTP and on paper: headless Chrome printed the seeded 默寫 Sheet to PDF and its text is `xué / □校`, `yì / 友□` and nothing else — no asked character. Two things the build taught: the preview page's title is now ASCII only (`Exam Champion`), because a browser prints the title in its header and the old one held 小學; and `layoutSheet` is generic so a block's hint pages with it. The hint input itself arrives with issue 03; it must stay off the paper, since a browser prints an input's raw value (RULE-4).

- 2026-11-27, the two-axis code review found one way an asked character still reached 默寫 paper: through the pinyin line. pinyin-pro passes a character it has no reading for through unchanged (𨋢 → 𨋢, A字 → A zì), so a rare character became its own "pinyin". Fixed before the merge: the pinyin wrapper drops every character of the 生字詞 itself, and a 默寫 block prints its pinyin through the same hiding as the hint, so even a character typed into the pinyin field prints as □. Verified in headless Chrome: 𨋢 prints as □ on paper, before and after a reload.
