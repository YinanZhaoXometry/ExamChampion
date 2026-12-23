# Issue tracker: Local Markdown

Issues and specs for this repo live as markdown files in `.scratch/`, committed
to git. No GitHub Issues. Configured 2026-11-24.

## Layout: Phase → Epic → Issue

Work is managed in Phases. Epics live under a Phase and restart at 1 inside
each one.

```text
.scratch/
└── phase-<N>-<slug>/
    └── epic-<M>-<slug>/          # one directory per Epic (the "feature" directory)
        ├── spec.md               # complete user stories & technical spec
        ├── epic.md               # slice table, parallel groups, status overview
        └── issues/
            ├── 01-<slug>.md      # one vertical slice per file, numbered from 01
            └── 02-<slug>.md
```

`.scratch/` holds the stage-1 phases (1–3) and is where every later phase
lands too. It is created when the first Epic of the first Phase is planned.

## Conventions

- The feature directory the skills refer to is the Epic directory,
  `.scratch/phase-<N>-<slug>/epic-<M>-<slug>/`.
- The spec is `spec.md` in that directory.
- Implementation issues are one file per ticket at `issues/<NN>-<slug>.md`,
  numbered from `01` in dependency order (blockers first), never a single
  combined tickets file.
- Status is a `Status:` line near the top of each issue file (role strings in
  [triage-labels.md](triage-labels.md)). `epic.md` mirrors it as ✅ done /
  ⬜ todo in its slice table, in the same commit.
- `epic.md` also marks which Epics or slices are **parallelizable**.
- Comments and conversation history append to the bottom of the file under a
  `## Comments` heading.
- Carry decision IDs into `spec.md` and `issues/`: architecture spine `AD-n`,
  ticket requirement `R<n>`.
- Standalone bugfix outside an Epic: its own `.scratch/<slug>/` directory with
  a `Status:` line. A bug found inside an Epic is an `issues/` file there.
- A worktree only sees committed files: commit a spec or an issue on `main`
  before opening the worktree that implements it.

## Relationship to BMad

BMad's planning output lives in `docs/` (see
[CONTRIBUTING.md](../../CONTRIBUTING.md), section 3). When `bmad-agent-po`
builds a ticket tree it is `docs/initiative-<slug>/` holding
`tickets/tickets.toml` and `tickets/epic-<slug>/`; the layout reference is
[help/ticketing-and-epics.md](../../.agents/skills/bmod-method/help/ticketing-and-epics.md).

One pipeline per scope: work tracked in `.scratch/` is not also sliced into
BMad story tickets, and the other way round. How a `.scratch/` Epic maps to a
BMad epic is not decided yet; record the decision here when the first
initiative is planned.

**Mapping (recorded 2026-11-27, first initiative):** one BMad epic maps to
one `.scratch/` Epic directory. Phase numbering follows the BMad build order:
`phase-<build-order>-<slug>` wraps the BMad epic of that order, and the
`.scratch/` Epic restarts at 1 inside it as
`epic-1-<same-slug>` (first instance:
`phase-1-shengzi-list/epic-1-shengzi-list` ↔
`docs/initiative-exam-champion-stage-1/tickets/epic-shengzi-list/`). The
`.scratch/` spec and issues carry the BMad epic's R-ids and constraint IDs so
the two sides cite one vocabulary.

**Across initiatives (recorded 2026-11-27, stage 2):** Phase numbers keep
counting; they never restart per initiative, so a `phase-<N>` directory means
one thing for the repo's life. Stage 1 used phases 1–3; stage 2's epics are
phase 4 (`phase-4-recall-sheet/epic-1-recall-sheet` ↔
`docs/initiative-exam-champion-stage-2/tickets/epic-recall-sheet/`) and
phase 5 (`phase-5-users/epic-1-users` ↔
`docs/initiative-exam-champion-stage-2/tickets/epic-users/`), in the BMad
build order. The epic's own Requirements restart at R1 inside each epic, so a
spec cites the parent id too (`R2 (parent R6)`).

**Led by a UX run (recorded 2026-12-01, stage 3):** the active initiative is
`initiative-exam-champion-stage-3`, one epic, `epic-app-shell`, built as
phase 7 (`phase-7-app-shell/epic-1-app-shell` ↔
`docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/`). No PRD was
written for it: the `bmad-ux` run came first, so it sits beside the epic
(`tickets/epic-app-shell/ux-app-shell/`) and its S1 to S11 are the
initiative's R1 to R11. A spec cites both (`R5`, design `S5`).

**A Phase without a BMad epic (recorded 2026-11-30, phase 6):** the merge
with math-champion is repo engineering, not an epic of either PRD, so it has
no ticket under `docs/initiative-*/`. It is tracked only in
`.scratch/phase-6-merge-math-champion/epic-1-merge-math-champion/`; its
decisions — the owner's and the coach's defaults — are listed in AGENTS.md
§What this is. Its spec was not committed on `main` before the worktree
opened (the owner had not asked for a commit): it was committed with the
Phase branch and reached `main` with the merge.

**Led by a gap review (recorded 2026-12-06, phase 11):** no PRD and no BMad
epic. The owner asked on 2026-12-05 for the feature lines against what they
needed and ordered the fixes the next day, answering two questions on the
way; the review's findings and those two answers are what the specs are
built on. One Phase holds three Epics this time —
`.scratch/phase-11-paper-first-review/epic-1-math-paper-first` (數學 leads on
paper; `docs/adr/0001-math-leads-on-paper.md`), `epic-2-chinese-review` (the
review behind 已會: stage-1 PRD RULE-3 amended, RULE-7 added, stage-2 OQ-10
taken up) and `epic-3-records` (the records and the verification). So an
Epic number restarts at 1 inside each Phase, and a Phase may hold more than
one Epic. Each `spec.md` quotes the owner's words and names the coach's
defaults as the coach's.

**Ordered as a list (recorded 2026-12-07, phase 12):** the owner wrote the
requests out themselves — six lines on the 列印練習紙 page and on 批改 — with
no review and no PRD before them, so there is no BMad epic. One Phase holds
two Epics (`.scratch/phase-12-sheet-pick-marking/epic-1-sheet/`,
`epic-2-marking/`), cut along the two screens the owner named. Each
`spec.md` quotes their lines verbatim, says what was wrong in the code, and
names the coach's defaults as the coach's.

**Requested in one message (recorded 2026-12-22, phase 13):** the owner wrote
the request themselves — a 語文 screen that looks a character up and shows it
large and bold in a 方格, and a setting that files what was looked up into
the List — with no review and no PRD before it, so there is no BMad epic.
One Phase holds one Epic (`.scratch/phase-13-lookup/epic-1-lookup/`). Its
`spec.md` quotes the request verbatim, reads what the code had, and names
the coach's defaults as the coach's. The stage-1 PRD gained FR-16, FR-17,
UJ-2 and RULE-1's one exception when the phase's records were written. Its
spec was not committed on `main` before the worktree opened, as phase 6's
was not: it was committed with the Phase branch and reached `main` with the
merge.

**Requested in one message (recorded 2026-12-22, phase 14):** the owner wrote
the request themselves — Simplified typed into 查字 must answer with the
Traditional character, and, as a standing rule, nothing but Traditional
enters the List or is shown — with no review and no PRD before it, so there
is no BMad epic. One Phase holds one Epic
(`.scratch/phase-14-traditional-only/epic-1-traditional-only/`). Its
`spec.md` quotes the request verbatim, reads what the code had, and names the
coach's defaults as the coach's. The conversion rule was settled by probes
before any code (the spec's issue 01 says what was rejected and why). Issue
04 was opened by the walk of issue 03 — the preview printed a hint as typed
— and 03 was closed after it. The stage-1 PRD gained RULE-8, and FR-1,
FR-16 and FR-17 (and the stage-2 PRD's FR-10) their notes, when the phase's
records were written. As with phases 6 and 13, the spec was not committed on
`main` before the worktree opened: it reached `main` with the merge.

**Requested in one message (recorded 2026-12-22, phase 15):** the owner wrote
the request themselves — every finally-printed 語文 Sheet is the page of a
方格本, the A4 body gridded, the pinyin above its own square — with no review
and no PRD before it, so there is no BMad epic. One Phase holds one Epic
(`.scratch/phase-15-grid-notebook/epic-1-grid-notebook/`). Its `spec.md`
quotes the request verbatim, reads what the code had (stage 1's two columns,
phase 12's packed words — both superseded), and names the coach's defaults as
the coach's. The walk opened a fix inside issue 02 — a blank square carried
the 默寫 hint area on a 抄寫 Sheet and squeezed its 田字格 — and was closed
there. As with phases 6, 13 and 14, the spec was not committed on `main`
before the worktree opened: it reached `main` with the merge.

**Requested in one message (recorded 2026-12-23, phase 16):** the owner wrote
the request themselves — the model character's font must be 自由香港楷書
(Free HK Kai), the Hong Kong forms of 《常用字字形表》, 趙 being their example
— with no review and no PRD before it, so there is no BMad epic. One Phase
holds one Epic (`.scratch/phase-16-free-hk-kai/epic-1-free-hk-kai/`). Its
`spec.md` quotes the request verbatim, reads what the code had, and names
the coach's defaults as the coach's. The font was verified, and its slicing
and the hollow strokes of the synthetic bold were settled, before any app
code (issues 01 and 02 say what was measured and what was rejected). The
stage-1 PRD's OQ-4 was answered by the request and FR-5 and FR-16 gained
their notes when the phase's records were written. As with phases 6 and
13–15, the spec was not committed on `main` before the worktree opened: it
reached `main` with the merge.

## When a skill says "publish to the issue tracker"

Create the file inside the Epic directory, creating directories as needed:
`spec.md` for a spec, `issues/<NN>-<slug>.md` for a ticket. A standalone
bugfix goes in its own `.scratch/<slug>/`.

## When a skill says "fetch the relevant ticket"

Read the file at the referenced path. The user will normally pass the path or
the issue number directly. Numbers come from the files on disk, never from
memory.

## Wayfinding operations

Used by `/wayfinder`. The **map** is a file with one **child** file per ticket.
The effort's directory is `.scratch/<effort>/`.

- **Map**: `.scratch/<effort>/map.md` (the Notes / Decisions-so-far / Fog body).
- **Child ticket**: `.scratch/<effort>/issues/NN-<slug>.md`, numbered from `01`, with the question in the body. A `Type:` line records the ticket type (`research`/`prototype`/`grilling`/`task`); a `Status:` line records `claimed`/`resolved`.
- **Blocking**: a `Blocked by: NN, NN` line near the top. A ticket is unblocked when every file it lists is `resolved`.
- **Frontier**: scan `.scratch/<effort>/issues/` for files that are open, unblocked, and unclaimed; first by number wins.
- **Claim**: set `Status: claimed` and save before any work.
- **Resolve**: append the answer under an `## Answer` heading, set `Status: resolved`, then append a context pointer (gist + link) to the map's Decisions-so-far in `map.md`.
