# 05: Filters — 年級 and 狀態 pills over URL searchParams

**What to build:** a filter row under the header: 年級 pills (全部 + 小一…小六)
and 狀態 pills (全部 / 未會 / 已會), one active pill per group. A click
updates the rendered list and the URL searchParams together, so browser back,
refresh, and a kept link restore the exact view. With a 年級 filter active,
only that grade section shows; section counts respect the active filters.

Spec: [spec.md](../spec.md) · UI: UX spines IA (filter row, pills), Component
Patterns (filter pills), Interaction Primitives · IDs: R2, FR-2, FR-8
groundwork (the not-known view is what epic-marking-loop's picker reuses).

**Blocked by:** 04-list-view.

**Status:** ready-for-agent

- [x] tapping 未會 collapses the list to 未會 rows, per-grade counts follow the filter
- [x] tapping a 年級 shows only that section; combined 年級+狀態 filters compose
- [x] a filter click is visible in the URL; back/refresh/shared link restore the exact view
- [x] active pill styling per the DESIGN spine (primary fill); one active pill per group
