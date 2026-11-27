# 01: Sheet tracer — sessions schema, preview renders one 田字格 block, browser print

**What to build:** the thinnest sheet path: `print_sessions` +
`print_session_items` schema (grade enum, status `printed`/`marked`, items
with index/text/pinyin), a seed script creating one session with two items,
and `/print/[id]` rendering the sheet — pinyin line + 田字格 row (model
生字詞 in box one, empty boxes) — with `@page` A4 print CSS so the browser's
print dialog produces a clean page. The page shell matches the DESIGN spine.

Spec: [spec.md](../spec.md) · UI:
[DESIGN.md](../../../docs/initiative-exam-champion-stage-1/tickets/epic-sheet-print/ux-sheet-print/DESIGN.md)
+ [EXPERIENCE.md](../../../docs/initiative-exam-champion-stage-1/tickets/epic-sheet-print/ux-sheet-print/EXPERIENCE.md)
· IDs: R5 groundwork, RULE-1–2.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [x] seed creates one session with two items (text + placeholder pinyin)
- [x] /print/[id] renders each item as a block: pinyin line + 田字格 row (model in box one via system Kai)
- [x] printing from the browser yields A4 with the toolbars hidden and the grids intact
- [x] 田字格 is pure CSS (solid outer border, dashed cross), no images
- [x] vitest seam: one trivial test proves the runner for the sheet domain
- [x] no write path changes 生字詞 states (RULE-3)

## Comments

- 2026-11-27, done by the agent session; two-axis review findings fixed before merge (layoutSheet and PinyinInput wired into the preview, ordered items, transactional create, kai sizing via container queries, picker empty states and chips; spec amended: grade lives on items).
