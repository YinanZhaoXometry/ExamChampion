# 04: List view — grade sections, badges, empties, skeletons

**What to build:** the /list body becomes the real view: six grade sections
小一→小六 in school order, each a list card whose header is the grade chip +
共 N 個; rows of 生字詞 / state badge (未會 or 已會) / row actions
(actions render but only do what earlier slices built). All six sections
render even when empty; empty sections show 暫無生字詞, an empty ledger shows
the empty-state card (尚未錄入生字詞 + ＋ 新增生字詞). While loading, cards
show skeleton rows in the divider fill.

Spec: [spec.md](../spec.md) · UI: UX spines Information Architecture, State
Patterns, Component Patterns (grade section, state badge, empty-state card) ·
IDs: R2, FR-2.

**Blocked by:** 01-scaffold-tracer.

**Status:** ready-for-agent

- [ ] sections render 小一→小六 in school order, each with grade chip + 共 N 個
- [ ] every row shows its state badge; read-only here (only marking changes state, another epic)
- [ ] empty grade → 暫無生字詞; empty ledger → empty-state card with the add CTA
- [ ] loading renders skeleton rows in the divider fill and resolves in place
- [ ] all visuals per the DESIGN spine tokens (cards, chips, badges, ramp)
