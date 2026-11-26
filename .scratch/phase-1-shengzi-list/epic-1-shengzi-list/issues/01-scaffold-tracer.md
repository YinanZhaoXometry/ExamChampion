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

- [ ] `npm run dev` serves /list with the shell (字庫 title, page bg, header bar) per the DESIGN spine
- [ ] the seeded 生字詞 renders through the data layer (schema → query → UI), not a hardcoded string in the page
- [ ] schema enforces unique trimmed text; 年級 enum is the fixed set 小一…小六; state defaults to not_known
- [ ] vitest runs with the seam from spec Testing Decisions; one trivial passing test proves the runner
- [ ] `.env.example` documents `DATABASE_URL`; no other env var is read
- [ ] `.gitignore` covers node_modules, .next, `.env.local` (`.env*` rule already exists)
- [ ] Traditional Chinese only in UI strings (RULE-2); zh-Hant lang attribute
