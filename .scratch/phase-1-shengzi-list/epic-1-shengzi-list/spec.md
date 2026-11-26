Status: ready-for-agent

# Phase 1 · Epic 1 — The List: enter, see, fix (spec)

Sources: BMad epic `docs/initiative-exam-champion-stage-1/tickets/epic-shengzi-list/epic-shengzi-list.md`
(R1–R3), its UX spines `.../ux-shengzi-list/DESIGN.md` and `EXPERIENCE.md`
(status final — the UI contract), the initiative R1–R7, the PRD (FR-1 to
FR-3, RULE-1 to RULE-3). Requirement and rule IDs below cite those documents
and are not restated.

## Problem Statement

The owner's child (Primary 3, Hong Kong) keeps meeting 生字詞 he does not
know and lost marks in the final exam because of it. The owner has no single
place to keep those 生字詞, see which ones the child still does not know, and
get them back into practice without retyping.

## Solution

A Traditional-Chinese web page (字庫, at `/list`) where the owner keeps every
生字詞 filed under a 年級, adds them one at a time or by pasting a whole
block, sees them grouped by grade with each one's 已會/未會 state, and fixes
or removes mistakes. New entries start 未會. The child never touches the app
(RULE-1); practice itself happens on paper and is epic 2's concern.

## User Stories

1. As the owner, I want to add one 生字詞 with its 年級, so that the family's vocabulary ledger keeps growing in one place. (R1)
2. As the owner, I want to paste a whole block of 生字詞 and have each token become its own entry, so that a week's dictation scope takes one paste instead of per-word forms. (R1)
3. As the owner, I want the paste box to show a live count (共 N 個) as tokens parse, so that I notice parsing problems before saving.
4. As the owner, I want duplicates skipped and reported (新增 X 個，略過重複 Y 個), so that the List never fills with repeats however carelessly I paste.
5. As the owner, I want a 生字詞 to be unique across the whole List by its text alone, so that the same word cannot exist twice under two grades; moving it between grades is an edit, not a re-entry. (grilling decision, 2026-11-27)
6. As the owner, I want every new entry to start 未會, so that everything I add is queued for practice by default. (RULE-3, epic decision)
7. As the owner, I want the List grouped 小一→小六 with per-grade counts, so that I can see each year's load at a glance. (R2)
8. As the owner, I want each row to show 已會 or 未會, so that what is still not known is visible without opening anything. (R2)
9. As the owner, I want 年級 filter pills (全部 + six grades), so that I can look at one grade alone.
10. As the owner, I want 狀態 filter pills (全部 / 未會 / 已會), so that Friday's check shows exactly what still needs practice.
11. As the owner, I want filters to live in the URL, so that a refresh or a kept link restores the exact view.
12. As the owner, I want to correct a mistyped 生字詞, so that a wrong character does not poison practice. (R3)
13. As the owner, I want to remove a wrong entry after a confirm step, so that cleanup is deliberate and one mis-click cannot lose data. (R3)
14. As the owner, I want empty grades to say 暫無生字詞 (and an empty ledger to offer ＋ 新增生字詞), so that an empty screen tells me what to do next.
15. As the owner, I want loading skeleton rows and pending button labels (錄入中… / 處理中…), so that the screen never looks frozen.
16. As the owner, I want inline error text beside the button in danger red, so that a failure tells me what happened where I am looking.
17. As the owner, I want the whole UI in Traditional Chinese, so that it reads naturally. (RULE-2)
18. As the owner, I want the same column usable on my phone, so that Friday's check works away from the desk.
19. As the owner, I want the app reachable without a login in the first version, so that a solo family tool has no ceremony. (epic decision)
20. As the owner, I want the scaffold deployed locally with the data layer wired end to end, so that every later story lands on a running foundation. (tracer)

## Implementation Decisions

- **Stack** — Next.js 16 App Router, TypeScript strict, Tailwind 4, drizzle-orm with Neon Postgres, vitest; repo layout follows math-champion: route shells in `src/app`, each domain under `src/features/<domain>/` with schema, queries, and actions; server actions are the only write path (epic decision, 2026-11-26; the constraint "build on math-champion where it fits").
- **Schema** — one 生字詞 table: unique text (trimmed; the grilling decision above), 年級 as an enum over the fixed set 小一…小六, state enum `known`/`not_known` defaulting `not_known` (RULE-3's initial state), timestamps. No user table in this version (no login).
- **Dedupe** — uniqueness enforced at the schema level on trimmed text; the paste path reports skips instead of failing; single add surfaces the duplicate inline. Dedupe never normalizes glyph forms (see Out of Scope).
- **Modules** — the list domain owns the table, its queries, and its actions (add single, add batch, edit, remove); no separate auth, user, or settings modules in this phase.
- **UI contract** — the two UX spines win on conflict: page shell, list cards, filter pills, state badges, empty states, dialogs (單個錄入 titled 單個錄入, reused by edit; 批量貼上 with live count), inline-error feedback with `router.refresh()`, no toast library, emoji-only iconography, no dark mode, `/list` as the route.
- **Environment** — one variable, `DATABASE_URL`, read from `.env.local`, pointing at a new Neon project owned by the owner (grilling decision, 2026-11-27); `.env.example` documents it in the same commit that first reads it.
- **Deployment** — deferred: the tracer runs locally first; Vercel deployment happens when the owner provides account access (grilling decision, 2026-11-27).

## Testing Decisions

- **Seam** — the list domain's data functions are the single test seam: token parsing (newline/space split, empties ignored), dedupe/trim logic, and state defaults are pure functions tested directly; persistence goes through thin wrappers around those functions and drizzle types. This is the highest seam without a database in the loop.
- **Prior art** — math-champion's vitest setup: node environment, unit tests beside the feature code, no database, component, or e2e tests. The same shape is copied; nothing fancier is introduced for one screen.
- **Not tested via suites** — visual/behavioral fidelity to the UX spines is verified by the epic's Done-when checks against the local dev site, not by component tests.

## Out of Scope

- Sheet compile, print, and pinyin (epic-sheet-print); marking and state changes after creation (epic-marking-loop).
- The recall kind of Sheet and everything gated by OQ-1/OQ-2.
- Multi-user login and the user table (OQ-7, a later version).
- Photo/file import, stroke-order animation, sound, Cantonese romanization (PRD non-goals).
- Glyph normalization: text is stored exactly as typed; OQ-4 (Hong Kong glyph forms) stays open and gates real data entry, not this build (owner deferral, 2026-11-25/26).
- Deployment to Vercel (deferred until the owner provides access).

## Further Notes

- Freshly entered 生字詞 start 未會; only marking ever flips state, and marking is another epic — this phase's List is read-only for state.
- The UX spines' inline `[ASSUMPTION]` tags (entry-button placement, 📋 emoji, scrim value, active-pill styling, skeleton fill, phone row collapse) are accepted design defaults, not open questions.
- Deployment needs two owner-provided artifacts in this order: `DATABASE_URL` (new Neon project) now; Vercel access later.
