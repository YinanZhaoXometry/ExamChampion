# AGENTS.md

Guidance for AI agents working in this repository. The operating loop is the
solo-owner + agent dev workflow: see `docs/agents/workflow.md`.

## What this is

A math practice/challenge project (truth from README, 2026-11-22). Stack:
none yet — no code exists; the first epic's greenlight picks the stack and
updates this file in the same commit as the code. Repo shape: single package,
single context. Coordination is docs-as-coordination: planning state lives in
committed files on `main` (the `.scratch/` board), never in chat history or
uncommitted local files.

## Repo layout

```
AGENTS.md                    ← this file: repo brain
README.md                    ← public blurb (minimal)
docs/agents/
  workflow.md                ← process contract: epic lifecycle, worktrees, claims
  issue-tracker.md           ← the .scratch/ board conventions (the tracker)
  triage-labels.md           ← triage roles as board Status strings
  domain.md                  ← glossary/ADR reading rules (files created lazily)
.scratch/
  phase-1/roadmap.md         ← the board: one row per epic, never pre-filed
Makefile                     ← orchestrator: `make spec` = every gate
scripts/check-gate-sync.sh   ← gate-sync implementation
.github/workflows/ci.yml     ← CI mirror of `make spec`
```

## Commands

There is no stack yet, so there are no build/dev/run commands — they land
with the first stack, added to this section in the same commit as the code.

```
make spec        # every gate, every stack, CI-mirrored order; nonzero on first failure
make gate-sync   # run one gate (same entry the recipe uses)
```

Gates run today (2026-11-22):

<!-- gates:begin — keep in sync with Makefile `GATES` and CI (ci.yml runs `make spec`) -->
1. gate-sync — AGENTS.md gate list ⇄ Makefile `GATES` ⇄ CI mirror stay in lockstep
<!-- gates:end -->

Keep in sync with CI: `.github/workflows/ci.yml` runs `make spec` — same
steps, same order. A gate change lands in all three places in one commit.

## Architecture

Not chosen yet (no code). When a stack lands, this section records, per
stack, the ONE seam for each cross-cutting concern (auth, data access,
provider/AI, state).

## Conventions

Enforced conventions only — each with its gate or check:

- **Board is the only tracker** — planning state lives in committed
  `.scratch/` files on `main`, not GitHub Issues; enforced by review plus the
  cross-session rules in `docs/agents/workflow.md`.
- **Gate sequence lockstep** — the AGENTS.md gate list, the Makefile `GATES`
  var, and CI stay identical; enforced by the `gate-sync` gate.

## State truth

None yet — no storage, no env vars. The first code that introduces a
persisted key or env var records it here: name — owner file — semantics.

## Gotchas

No entries yet. The first incident ≥ ~15 min (or any owner correction) lands
here as: symptom → root cause → imperative rule, dated.

## Agent skills

### Workflow

Epic lifecycle, routing ladder, worktree + claim discipline:
`docs/agents/workflow.md`.

### Issue tracker

Local markdown board under `.scratch/` (not GitHub Issues):
`docs/agents/issue-tracker.md`.

### Triage labels

The five canonical roles map to board `Status:` strings; done =
`done <date> — <commits>`: `docs/agents/triage-labels.md`.

### Domain docs

Single-context: root `GLOSSARY.md` + `docs/adr/`, created lazily:
`docs/agents/domain.md`.
