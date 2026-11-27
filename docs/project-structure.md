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
├── package.json              exists  Scripts: dev, build, lint, typecheck, test, db:generate,
│                                     db:migrate, seed:dev
├── public/                   exists  Next.js static assets (scaffold defaults)
├── scripts/                  exists  seed-dev.ts (one hardcoded 生字詞) and seed-sheet.ts
│                                     (a print session with two items), both idempotent
├── src/                      exists  The app (Phase 1, epic 1). Layout mirrors math-champion
│   ├── app/                  exists  Route shells: layout (lang zh-Hant), page (redirect),
│   │   │                             list/page.tsx (the 字庫 screen), list/loading.tsx
│   │   └── globals.css               Tailwind import; Arial + system CJK body; light only
│   ├── db/                   exists  index.ts: the single postgres.js + drizzle client;
│   │   │                             schema.ts aggregates feature schemas;
│   │   └── migrations/               drizzle-kit output, committed (0000 table, 0001 enums)
│   ├── env.ts                exists  The single zod-validated env entry (DATABASE_URL)
│   └── features/
│       └── list/             exists  The 字庫 domain: schema (pg enums, unique text),
│                                   queries, actions (server actions, only write path),
│                                   entries (pure seam), view (groupByGrade),
│                                   filters (resolve/filterRows), constants,
│                                   components (dialogs, pills); *.test.ts beside
│       └── sheet/            exists  The print + marking domain (epics 2-3): schema (print
│                                   sessions + items with pinyin snapshot, status enum),
│                                   actions (create session, update item pinyin,
│                                   completeMarking per RULE-3), pinyin (pinyin-pro
│                                   wrapper, planSession), layout (layoutSheet
│                                   pagination), marking (applyMarking), queries,
│                                   picker/preview/marking components; *.test.ts beside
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
│   └── initiative-exam-champion-stage-1/  exists  BMad ticket tree for stage 1, active per
│                                       _bmad/custom/config.user.toml: the initiative file
│                                       (requirements R1-R7 lifted from the PRD), its .memlog.md,
│                                       and tickets/: tickets.toml (three epics in build order)
│                                       and epic-*/ folders, each with its epic file (refined
│                                       2026-11-26/27), .memlog.md, and its ux-<slug>/ run
│                                       (shengzi-list, sheet-print, marking-loop; DESIGN +
│                                       EXPERIENCE, status final). A later
│                                       initiative-<slug>/ follows the same shape
├── .scratch/                 exists  Local specs, epics, issues. The issue tracker:
│   │                                 committed, never ignored; mapping to BMad epics
│   │                                 recorded in docs/agents/issue-tracker.md
│   ├── phase-1-shengzi-list/  done    Phase 1 (epic 1, The List): spec, epic, issues 01…07, all closed
│   ├── phase-2-sheet-print/
│   │   └── epic-1-sheet-print/
│   │       ├── spec.md               Phase 2 spec (Status: ready-for-agent)
│   │       ├── epic.md               Slice table (5 slices: tracer, picker, layout, pinyin, sweep)
│   │       └── issues/01…05-*.md     Vertical slices, Status: line inline
│   └── phase-3-marking-loop/
│       └── epic-1-marking-loop/
│           ├── spec.md               Phase 3 spec (Status: ready-for-agent)
│           ├── epic.md               Slice table (3 slices: tracer, complete-marking, sweep)
│           └── issues/01…03-*.md     Vertical slices, Status: line inline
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
