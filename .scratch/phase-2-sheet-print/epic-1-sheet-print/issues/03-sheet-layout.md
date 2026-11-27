# 03: Sheet layout — A4 pagination and print CSS

**What to build:** the preview paginates properly: a pure `layoutSheet(items)`
in the sheet domain producing pages of ten blocks (2 columns × 5 rows) in
item order, and the preview rendering one A4 page section per page with the
full print CSS (`@page` A4, 14mm margins, `print:hidden` toolbar, block
page-breaks). Twenty items print as exactly two clean pages.

Spec: [spec.md](../spec.md) (Implementation Decisions: Sheet layout; Testing
Decisions: layoutSheet is the seam) · UI: DESIGN.md Sheet block/田字格 ·
IDs: R5.

**Blocked by:** 01-sheet-tracer.

**Status:** ready-for-agent

- [x] layoutSheet: 10 blocks per page, order preserved, overflow pages in order
- [x] preview renders one A4 page section per layout page; 20 items → exactly 2 pages
- [x] print CSS: toolbars hidden on paper, grids and text survive, no stray colors
- [x] unit tests at the seam: pagination order (10/10 for 20 items, 10/3 for 13), stability for empty input

## Comments

- 2026-11-27, done by the agent session; two-axis review findings fixed before merge (layoutSheet and PinyinInput wired into the preview, ordered items, transactional create, kai sizing via container queries, picker empty states and chips; spec amended: grade lives on items).
