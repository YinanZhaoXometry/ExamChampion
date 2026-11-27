Status: ready-for-agent

# Phase 2 · Epic 1 — Pick a Batch, print a Sheet (spec)

Sources: BMad epic
`docs/initiative-exam-champion-stage-1/tickets/epic-sheet-print/epic-sheet-print.md`
(parent R4/R5 → FR-4/FR-5), its UX spines `.../ux-sheet-print/DESIGN.md` and
`EXPERIENCE.md` (status final — the UI and print contract), the PRD
(FR-4, FR-5, RULE-1 to RULE-3). The List domain (`src/features/list`) is the
existing source of not-known 生字詞.

## Problem Statement

The owner has a growing ledger of 生字詞 the child has not mastered, but
getting them onto paper means hand-copying words into a practice sheet every
week — retyping, formatting grids, adding pinyin by hand.

## Solution

A picker page (`/print`) listing only the not-known 生字詞, grouped by 年級,
where the owner ticks about 20 and generates a practice sheet; and a preview
page (`/print/[id]`) that renders the saved batch as an A4 sheet — pinyin
line, model 生字詞 in the first 田字格, empty boxes to copy — printable
straight from the browser. Sheets are saved as sessions, so a lost sheet can
be printed again.

## User Stories

1. As the owner, I want the picker to list only 未會 生字詞, so that nothing already mastered lands on the sheet. (R4)
2. As the owner, I want the not-known 生字詞 grouped by 年級 with per-grade 全選本組, so that I can take a whole grade's list in one tap. (R4)
3. As the owner, I want a live count (已選 N 個) against the target of about 20, so that I batch sensibly. (R4)
4. As the owner, I want 生成練習紙 to save the batch as a session, so that a lost sheet can be printed again later.
5. As the owner, I want the preview to show each 生字詞 as a block: pinyin line + model character in the first 田字格 + three empty boxes, so that my child copies with the right model. (R5)
6. As the owner, I want the pinyin pre-filled automatically, so that I do not look it up per word. (R5)
7. As the owner, I want to correct any pinyin on the preview before printing, so that a wrong auto-fill never reaches paper. (R5)
8. As the owner, I want the sheet laid out A4, ten blocks per page, flowing to more pages, so that 20 生字詞 print on exactly two clean pages. (R5)
9. As the owner, I want to print straight from the browser with the toolbars hidden on paper, so that the sheet is the only thing that comes out. (R5)
10. As the owner, I want an empty picker to tell me everything is mastered (with a way back), so that an empty screen still points somewhere. (R4)
11. As the owner, I want the whole flow in Traditional Chinese, so that it reads naturally. (RULE-2)
12. As the owner, I want the model character in a handwriting-style font, so that my child copies a realistic model. (R5)

## Implementation Decisions

- **Schema** — `print_sessions` (id, status `printed`/`marked` default
  `printed`, created_at, marked_at) and `print_session_items` (id,
  session_id references sessions with ON DELETE CASCADE, item_index, text,
  pinyin not null default '', grade enum). The grade lives on the item: the
  UX flow allows a batch to mix grades, so each item keeps its own 年級
  (amended 2026-11-27 after the review found the divergence). The session snapshots what was printed; deleting a session deletes its items. 生字詞 states are untouched by this phase (RULE-3; marking is phase 3).
- **Pinyin** — `pinyin-pro` (MIT) fills pinyin for each item at session creation; each item's pinyin is editable on the preview via a server action (one field per blur), persisted on the session item.
- **Sheet layout** — a pure `layoutSheet(items)` in the sheet domain: ten blocks per page (2 columns × 5 rows), overflow pages in order; the preview renders the pages; print CSS (`@page` A4, 14mm margins, `print:hidden` toolbars, block page-breaks) follows math-champion's approach.
- **田字格** — pure CSS: square box, solid outer border, dashed cross; no images, no canvas.
- **Model character font** — system Kai (`Kaiti TC`/`BiauKai`); no CJK webfont bundled. The OQ-4 stopgap from the UX run (swap to 自由香港楷書 if EDB forms are demanded) stands.
- **Modules** — a `sheet` feature domain owns the session schema, actions (create session from picked ids, update item pinyin), layout, and components; it reads not-known rows from the list domain's tables.
- **Routes** — `/print` (picker), `/print/[id]` (preview). The list header gains a 列印 link.

## Testing Decisions

- **Seam** — the sheet domain's pure functions: `layoutSheet` (pagination order and page breaks) and the pinyin wrapper (given a fixed word, returns the expected pinyin with tone marks; multi-character words stay one unit).
- **Prior art** — the list domain's tests (vitest, node, beside the feature): same shape.
- **Not suite-tested** — print fidelity (A4, 田字格 geometry) is verified manually against the epic's Done-when; browser print cannot be unit-tested.

## Out of Scope

- The recall Sheet (gated by OQ-1/OQ-2, version after).
- Marking and any state change (phase 3).
- Server-side PDF generation (browser print is the contract until insufficient).
- Editing the batch after creation (re-generate instead); deleting sessions.

## Further Notes

- OQ-4 (glyph forms) stays open; the system-Kai stopgap covers the build, real data entry may still force the EDB font swap.
- Deployment (Vercel) and the Neon swap wait on the owner, as in phase 1.
