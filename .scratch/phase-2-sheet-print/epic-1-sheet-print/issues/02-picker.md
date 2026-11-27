# 02: Picker — not-known checkbox rows, live count, 生成練習紙

**What to build:** the `/print` page: only 未會 生字詞, grouped by 年級, each
row a checkbox + 生字詞 + grade chip; per-section 全選本組; a sticky selection
bar (已選 N 個（目標約 20）, aria-live) with 生成練習紙 disabled at 0. On
submit a server action creates the session: items snapshot text + grade, and
`pinyin-pro` fills each item's pinyin. The list header gains a 🖨️ 列印 link.
Empty state: 目前全部生字詞都已標記為已會 with a link back.

Spec: [spec.md](../spec.md) · UI: UX spines IA, Component Patterns, State
Patterns, Flow 1 · IDs: R4, FR-4.

**Blocked by:** 01-sheet-tracer.

**Status:** ready-for-agent

- [x] picker lists only not-known rows, grouped 小一→小六; empty grade renders 已全部掌握
- [x] selection count updates live (aria-live); 生成 disabled at 0, reads 生成中… while saving
- [x] 生成 creates one session + items (pinyin filled by pinyin-pro, tone marks) and navigates to /print/[id]
- [x] whole-list empty state with link back
- [x] unit tests at the seam: the pinyin wrapper (fixed word → expected pinyin with tone marks)
- [x] RULE-1/RULE-3: nothing child-facing on screen; no state writes

## Comments

- 2026-11-27, done by the agent session; two-axis review findings fixed before merge (layoutSheet and PinyinInput wired into the preview, ordered items, transactional create, kai sizing via container queries, picker empty states and chips; spec amended: grade lives on items).
