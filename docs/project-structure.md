# Project Structure

> **Drift rule:** update this map in the same commit that adds or moves a directory.

Legend: **exists** = on disk (2026-11-24) · **lazy** = created the first time
it is needed, by the tool named. Single repo, single context; no monorepo
split. No application code yet.

```text
exam-champion/
├── AGENTS.md                 exists  Hard constraints and commands. The rulebook agents load
├── CONTRIBUTING.md           exists  Reading order, env setup, workflow, gotchas
├── README.md                 exists  Intro + pointers only
├── .gitignore                exists  macOS junk and .env*; keeps .env.example
├── docs/                     exists  All planning. Also BMad's output folder (core.output_folder)
│   ├── project-structure.md  exists  This map
│   ├── agents/               exists  Per-repo config the engineering skills read
│   │   ├── issue-tracker.md          Owns: where issues live, how they are published and fetched
│   │   ├── triage-labels.md          Owns: the label strings for the five triage roles
│   │   └── domain.md                 Owns: where the glossary and ADRs live, and reading rules
│   ├── GLOSSARY.md           lazy    Term authority (/domain-modeling)
│   ├── adr/                  lazy    Decision records, 0001-<slug>.md (/domain-modeling)
│   └── initiative-<slug>/    lazy    BMad output for one initiative: brief-<slug>/, prd-<slug>/,
│                                      ux-<slug>/, architecture-<slug>/, tickets/
├── .scratch/                 lazy    Local specs, epics, issues. The issue tracker:
│   │                                committed, never ignored
│   └── phase-<N>-<slug>/
│       └── epic-<M>-<slug>/
│           ├── spec.md               Complete user stories + technical spec
│           ├── epic.md               Slice table, parallel groups, status overview
│           └── issues/NN-<slug>.md   One vertical slice per file, Status: line inline
├── .agents/skills/           exists  67 project skills, canonical copies (28 BMad, 39 Matt Pocock)
├── .claude/skills/           exists  67 relative symlinks into .agents/skills/ (Claude Code)
├── skills-lock.json          exists  Pins each project skill to its source, commit, and hash
└── _bmad/                    exists  BMad runtime. Tooling, not docs
    ├── config.toml                   Committed. [core] output_folder → {project-root}/docs
    ├── scripts/, core-tools/, method/ Committed. Scripts the BMad skills call, run with uv run
    ├── custom/.gitignore             Committed. Ignores *.user.toml
    ├── custom/config.user.toml       Ignored, not created yet. Personal answers, active initiative
    └── render/                       Ignored (own .gitignore). Machine-specific skill snapshots
```

With no initiative active, BMad writes its `<type>-<slug>/` folders straight
into `docs/`. Some of its skills also use folders at the `docs/` root when
they run: `raw/`, `notes/`, `backlog/`, `party-mode/`.

Not present yet: application directories such as `src/`, `scripts/`,
`migrations/`, `.github/`, and `.env.example`, and any load-bearing ignored
directory such as `.local/`. Add each one here, with its owns and rules line,
in the commit that creates it.

Ignored but load-bearing: `.env` and `.env.*` (only `.env.example` is kept),
`_bmad/render/`, and `_bmad/custom/*.user.toml`.
