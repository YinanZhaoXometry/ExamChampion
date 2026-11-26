# 01: Scaffold tracer — stack up, /list renders a 生字詞 end to end

**What to build:** the thinnest complete path: app scaffolded on the chosen
stack (Next.js 16 App Router, TypeScript strict, Tailwind 4, drizzle-orm with
Neon Postgres, vitest; repo layout per math-champion: route shells and
feature modules with server actions as the only write path), the 生字詞 table
migrated (unique trimmed text, 年級 enum 小一…小六, state `known`/`not_known`
defaulting `not_known`), and the page at `/list` reading through the data
layer to render whatever rows exist. Seed one hardcoded 生字詞 through the
data layer (a dev-only seed script, not UI) so the page proves schema → query
→ render. The screen's look comes from the UX spines' page shell; only the
shell is needed here — dialogs, filters, badges come in later slices.

Spec: [spec.md](../spec.md) (Implementation Decisions, Testing Decisions) ·
UI: [DESIGN.md](../../../docs/initiative-exam-champion-stage-1/tickets/epic-shengzi-list/ux-shengzi-list/DESIGN.md)
+ [EXPERIENCE.md](../../../docs/initiative-exam-champion-stage-1/tickets/epic-shengzi-list/ux-shengzi-list/EXPERIENCE.md)
· IDs: R1–R2 groundwork, RULE-1–2.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

**hitl steps (the only ones in this slice):**
- The owner creates a new Neon project and puts `DATABASE_URL` into
  `.env.local`; `.env.example` documents the variable in the same commit that
  first reads it (repo rule, AGENTS.md §State truth).
- The owner runs the dev server and sees the seeded row.

- [x] `npm run dev` serves /list with the shell (字庫 title, page bg, header bar) per the DESIGN spine
- [x] the seeded 生字詞 renders through the data layer (schema → query → UI), not a hardcoded string in the page
- [x] schema enforces unique trimmed text; 年級 enum is the fixed set 小一…小六; state defaults to not_known
- [x] vitest runs with the seam from spec Testing Decisions; one trivial passing test proves the runner
- [x] `.env.example` documents `DATABASE_URL`; no other env var is read
- [x] `.gitignore` covers node_modules, .next, `.env.local` (`.env*` rule already exists)
- [x] Traditional Chinese only in UI strings (RULE-2); zh-Hant lang attribute

## Comments

- 2026-11-27, done by the agent session: all checks green — seed inserted one row (聰明, 小三), vitest 3/3, typecheck and lint clean, dev server verified over HTTP (GET /list → 200 with the seeded row rendered; `/` → 307 to /list). The hitl steps were adapted with the owner standing instruction not to wait on confirmations: instead of the owner's Neon `DATABASE_URL`, local Postgres@17 (`postgresql://zhaoyinan@localhost:5432/exam_champion`, service started, database created) serves as the dev database — same drizzle dialect and driver, swapping to Neon later is one `.env.local` value. The dev-server run was verified by the session over HTTP rather than by the owner eyeballing it.
