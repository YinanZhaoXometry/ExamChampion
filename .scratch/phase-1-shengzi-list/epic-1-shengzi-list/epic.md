# Epic 1 — The List: enter, see, fix (phase-1-shengzi-list)

Spec: [spec.md](spec.md) · BMad epic:
[docs/initiative-exam-champion-stage-1/tickets/epic-shengzi-list/epic-shengzi-list.md](../../docs/initiative-exam-champion-stage-1/tickets/epic-shengzi-list/epic-shengzi-list.md)
· UI contract:
[ux-shengzi-list/DESIGN.md](../../docs/initiative-exam-champion-stage-1/tickets/epic-shengzi-list/ux-shengzi-list/DESIGN.md)
and
[EXPERIENCE.md](../../docs/initiative-exam-champion-stage-1/tickets/epic-shengzi-list/ux-shengzi-list/EXPERIENCE.md)
· Glossary: [docs/GLOSSARY.md](../../docs/GLOSSARY.md)

Build order mirrors BMad epic order; R1–R3 and RULE-1–3 cite the BMad epic,
FR-1–3 the PRD. Slices cut vertical paths through schema → actions → UI →
tests; the UI contract is the UX spines, never paraphrased.

## Slices

| # | Slice | Delivers | Blocked by | Status | Parallelizable |
|---|---|---|---|---|---|
| 01 | scaffold-tracer | Stack up, data layer wired, /list renders a 生字詞 end to end, locally | — | ✅ done | no (everything waits on it) |
| 02 | add-single | ＋ 新增生字詞 dialog: one entry, duplicate reported inline | 01 | ✅ done | ⧉ with 03, 04 |
| 03 | paste-batch | 批量貼上: token parse, live count, dedupe result line | 01 | ⬜ todo | ⧉ with 02, 04 |
| 04 | list-view | Grade sections with counts, state badges, empty states, skeletons | 01 | ⬜ todo | ⧉ with 02, 03 |
| 05 | filters | 年級 + 狀態 pills over URL searchParams | 04 | ⬜ todo | no |
| 06 | edit-remove | Edit (單個錄入, prefilled) and 刪除 with confirm | 02 | ⬜ todo | no |
| 07 | refactor-sweep | Cleanup only, from deferred review findings | 02–06 | ⬜ todo | no |

02, 03 and 04 all extend the page and actions file 01 creates: parallel lanes
work only with per-lane worktrees and a merge back into the phase branch
between lanes; sequential is the default.

## Status overview

Nothing started. Blocker to clear before 01 can finish: the owner creates a
new Neon project and puts `DATABASE_URL` into `.env.local` (grilling decision,
2026-11-27). Vercel deployment is deferred until the tracer runs locally.

## Done when (epic level, from the BMad epic)

- Adds one 生字詞 with a 年級 and sees it in the List.
- Pasting a block creates one entry per 生字詞.
- The List shows 生字詞 grouped by 年級, each marked known or not known.
- Corrects an entry and removes a wrong one; the List reflects both.
