# Project Structure

> **Drift rule:** update this map in the same commit that adds or moves a directory.

Legend: **exists** = on disk (2026-11-27) · **lazy** = created the first time
it is needed, by the tool named. Single repo, single context; no monorepo
split.

```text
exam-champion/
├── AGENTS.md                 exists  Hard constraints and commands. The rulebook agents load
├── CONTRIBUTING.md           exists  Reading order, env setup, workflow, gotchas
├── README.md                 exists  Intro + pointers only
├── .gitignore                exists  macOS junk, __pycache__/, node_modules, .next, .env*; keeps .env.example
├── .env.example              exists  Env template: DATABASE_URL only (AGENTS.md §State truth)
├── drizzle.config.ts         exists  drizzle-kit: schema src/db/schema.ts → src/db/migrations
├── eslint.config.mjs         exists  eslint with eslint-config-next
├── next.config.ts            exists  Next.js config (scaffold default)
├── package.json              exists  pnpm (pinned by packageManager); scripts: dev, build, lint,
│                                     typecheck, test, db:generate, db:migrate, seed:dev, seed:sheet,
│                                     seed:auth, claim:legacy
├── public/                   exists  Next.js static assets (scaffold defaults)
├── scripts/                  exists  seed-dev.ts (one hardcoded 生字詞), idempotent; seed-sheet.ts
│                                     (a print session with two items: a copy Sheet by default,
│                                     a recall Sheet with hinted 生字詞 under `-- recall`, idempotent);
│                                     seed-auth.ts (one throwaway sign-in account, idempotent);
│                                     dev-user.ts (that account, which every seed hangs its rows on);
│                                     claim-legacy.ts (the one-time claim: every row without a user
│                                     becomes the named account's; same-text rows are skipped and
│                                     named, to merge by hand)
├── src/                      exists  The app (Phases 1-5). Layout mirrors math-champion
│   ├── proxy.ts              exists  Next 16's middleware: a cookie-less visit to /list, /print or /marking
│   │                             goes to /login?callbackURL=…; server actions pass through
│   ├── app/                  exists  Route shells: layout (lang zh-Hant), page (redirect),
│   │   │                             list/ (the 字庫 screen, loading skeleton), print/ (picker)
│   │   │                             and print/[id] (preview: copy or recall blocks), marking/ (list
│   │   │                             and view), login/ (the sign-in and sign-up card),
│   │   │                             api/auth/[...all]/route.ts (the auth library's one HTTP
│   │   │                             entry; not a page)
│   │   ├── _components/              The one header of the signed-in screens (AppHeader) and the
│   │   │                             user corner (UserCorner: email, 登出); not routes
│   │   └── globals.css               Tailwind import; Arial + system CJK body; light only
│   ├── db/                   exists  index.ts: the single postgres.js + drizzle client;
│   │   │                             schema.ts aggregates feature schemas; owned.ts:
│   │   │                             ownedRow, one row narrowed to its user (RULE-5)
│   │   └── migrations/               drizzle-kit output, committed (0000 table, 0001 enums,
│   │                                 0002 print sessions, 0003 Sheet kind + 生字詞 hint, 0004 the
│   │                                 auth library's four tables, 0005 the user on 生字詞 and
│   │                                 Sheets with the text unique per user, 0006 the 生字詞 id on
│   │                                 Sheet items with its one-time backfill)
│   ├── env.ts                exists  The single zod-validated env entry (DATABASE_URL,
│                                   BETTER_AUTH_SECRET, optional BETTER_AUTH_URL)
│   └── features/
│       ├── list/             exists  The 字庫 domain: schema (pg enums, the text unique per
│       │                           user, hint), queries (by user), actions (server actions,
│       │                           the only write path to a
│       │                           生字詞 and its hint outside the Sheet preview), entries (pure seam: 生字詞 + hint
│       │                           validation), view (groupByGrade), filters, constants
│       │                           (年級, states, hint cap), components (dialogs, pills)
│       ├── auth/             exists  The sign-in domain (phase 5): schema (the auth library's user,
│       │                           session, account, verification), index (the auth instance:
│       │                           email + password only; name = email; no IP or user agent
│       │                           stored), session (requireUser: the signed-in user or null;
│       │                           requirePageUser: or a redirect to /login), client (the browser
│       │                           auth client; goToSignIn for an action that refused), forms
│       │                           (pure seams: the form
│       │                           check, the error wording, the callback path), login-card
│       └── sheet/            exists  The Sheet domain (phases 2-4): schema (print sessions
│                                   with kind + items with pinyin snapshot, status enum),
│                                   actions (create session, update item pinyin, update a
│                                   生字詞's hint, completeMarking per RULE-3), queries and
│                                   actions scoped to the signed-in user, hint
│                                   (printedHint, needsHint, isFullyHidden, isNotAReading; pure seams),
│                                   pinyin (pinyin-pro wrapper that drops a character it cannot read, planSession), layout
│                                   (layoutSheet), marking (applyMarking), constants (kinds,
│                                   flags), queries, picker/preview/marking components;
│                                   *.test.ts beside
├── docs/                     exists  All planning. Also BMad's output folder (core.output_folder)
│   ├── project-structure.md  exists  This map
│   ├── agents/               exists  Per-repo config the engineering skills read
│   │   ├── issue-tracker.md          Owns: where issues live, how they are published and fetched
│   │   ├── triage-labels.md          Owns: the label strings for the five triage roles
│   │   └── domain.md                 Owns: where the glossary and ADRs live, and reading rules
│   ├── brief-exam-champion/  exists  Brief run for Exam Champion, at the docs/ root because no
│   │                                  initiative is active. brief-exam-champion.md is the document,
│   │                                  its .html the view, review-rubric.md the review;
│   │                                  .memlog.md and .template.md are its run state
│   ├── prd-exam-champion/    exists  PRD run for the first stage of Exam Champion, placed the same
│   │                                  way. prd-exam-champion.md is the document; .memlog.md and
│   │                                  .template.md are its run state
│   ├── prd-exam-champion-stage-2/  exists  PRD run for the second stage (the recall kind of Sheet
│   │                                  and users), placed the same way. prd-exam-champion-stage-2.md
│   │                                  is the document (status final; the coach's defaults tagged in
│   │                                  the body until the owner's read); .memlog.md, .template.md and
│   │                                  review-rubric.md are its run state
│   ├── GLOSSARY.md           exists  Term authority; created 2026-11-27 with the first resolved terms
│   ├── adr/                  lazy    Decision records, 0001-<slug>.md (/domain-modeling)
│   ├── initiative-exam-champion-stage-1/  exists  BMad ticket tree for stage 1 (closed: its three
│   │                                  epics built and merged 2026-11-27): the initiative file
│   │                                  (requirements R1-R7 lifted from the PRD), its .memlog.md,
│   │                                  and tickets/: tickets.toml (three epics in build order)
│   │                                  and epic-*/ folders, each with its epic file (refined),
│   │                                  .memlog.md, and its ux-<slug>/ run (shengzi-list,
│   │                                  sheet-print, marking-loop; DESIGN + EXPERIENCE, final)
│   └── initiative-exam-champion-stage-2/  exists  BMad ticket tree for stage 2, active per
│                                       _bmad/custom/config.user.toml since 2026-11-27: the
│                                       initiative file (R1-R8 lifted from the stage-2 PRD), its
│                                       .memlog.md, and tickets/: tickets.toml (two epics in
│                                       build order) and epic-recall-sheet/, epic-users/, each
│                                       with its epic file (refined; the coach's defaults in
│                                       Notes), .memlog.md, and its ux-<slug>/ run (recall-sheet,
│                                       users; DESIGN + EXPERIENCE, final)
├── .scratch/                 exists  Local specs, epics, issues. The issue tracker:
│   │                                 committed, never ignored; mapping to BMad epics
│   │                                 recorded in docs/agents/issue-tracker.md
│   ├── phase-1-shengzi-list/ done    Phase 1 (stage 1, epic 1, The List): spec, epic, issues 01…07
│   ├── phase-2-sheet-print/ done    Phase 2 (stage 1, epic 2, the copy Sheet): spec, epic, issues 01…05
│   ├── phase-3-marking-loop/ done   Phase 3 (stage 1, epic 3, marking): spec, epic, issues 01…03
│   ├── phase-4-recall-sheet/ done    Phase 4 (stage 2, epic 1, the recall Sheet): spec, epic.md (5
│   │                                 slices: tracer, kind-picker, hint-edit, prompt-flags, sweep),
│   │   └── epic-1-recall-sheet/      issues/01…05-*.md, all done and merged 2026-11-27
│   ├── phase-5-users/        done    Phase 5 (stage 2, epic 2, sign-in and ownership): spec, epic.md (6
│   │                                 slices: auth-tracer, login-page, guard-and-corner, ownership,
│   │   └── epic-1-users/             legacy-claim, sweep), issues/01…06-*.md, all done and merged
│   │                                 2026-11-28; each phase folder
│   │                                 holds epic-<M>-<slug>/ with spec.md, epic.md and issues/
├── bug-marking-after-text-edit/  needs-triage  A standalone bug outside every Epic: marking misses a
│                                     生字詞 whose text was edited after it was printed (bug.md);
│                                     fix in its own worktree after phase 5
├── .agents/skills/           exists  67 project skills, canonical copies (28 BMad, 39 Matt Pocock)
├── .claude/skills/           exists  67 relative symlinks into .agents/skills/ (Claude Code)
├── skills-lock.json          exists  Pins each project skill to its source, commit, and hash
├── tsconfig.json             exists  TS strict; "@/*" → src/*
├── vitest.config.ts          exists  Node environment; include src/**/*.test.ts
└── _bmad/                    exists  BMad runtime. Tooling, not docs
    ├── config.toml                   Committed. [core] output_folder → {project-root}/docs
    ├── scripts/, core-tools/, method/ Committed. Scripts the BMad skills call, run with uv run
    ├── custom/.gitignore             Committed. Ignores *.user.toml
    ├── custom/config.user.toml       Ignored. Created 2026-11-25: [core] active_initiative
    └── render/                       Ignored (own .gitignore). Machine-specific skill snapshots
```

With no initiative active, BMad writes its `<type>-<slug>/` folders straight
into `docs/`. Some of its skills also use folders at the `docs/` root when
they run: `raw/`, `notes/`, `backlog/`, `party-mode/`.

Not present yet: `.github/`, and any load-bearing ignored directory such as
`.local/`. Add each one here, with its owns and rules line, in the commit that
creates it.

Ignored but load-bearing: `.env` and `.env.*` (only `.env.example` is kept),
`_bmad/render/`, and `_bmad/custom/*.user.toml`.
