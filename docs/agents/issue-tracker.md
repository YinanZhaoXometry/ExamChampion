# Issue tracker: local markdown board

Planning coordination lives as committed markdown under `.scratch/` in this
repo — NOT in GitHub Issues. Committed files on `main` are the only tracker
state; if it is not committed to main, it does not exist.

## Layout

```
.scratch/
  phase-<N>/
    roadmap.md                  ← the board: one row per epic
    epic-<NN>-<slug>/
      epic.md                   ← status line: claimed <date>, worktree, branch
      spec.md                   ← grill output: numbered decisions B1..Bn
      issues/NN-<slug>.md       ← one file per ticket, numbered from 01
```

## Board (roadmap.md)

Table: `| # | Epic | Scope | Blocks | Status |`.
Statuses: `planned` → `claimed <date>` → `shipped <date> (PR #N)`.

## Ticket file format

```
# NN: <imperative title>
**What to build:** <outcome, verifiable in one review>
**Blocked by:** NN, NN
**Bound by:** AD-N, ADR-NNNN
**Status:** <role | done <date> — <commits>>
- [ ] verifiable outcome …
```

- `Status:` sits near the top and carries the triage role (see
  `triage-labels.md`); completed work records `done <date> — <commits>`.
- `Blocked by:` lists local ticket numbers; a ticket is unblocked when every
  blocker's status is done.
- Comments append under `## Comments` — never rewrite history.
- Epic dirs and tickets are created when the epic actually starts — never
  pre-filed empty shells.

## Frontier

Open + unblocked + unclaimed tickets, lowest number first.

## Publishing / fetching

- "Publish to the issue tracker" = create the ticket file (or board row) and
  commit + push to main in the same session. The claim IS the commit.
- "Fetch the relevant ticket" = `git pull`, then read the ticket file from
  `main`.

## GitHub Issues

The repo also has GitHub Issues (`gh` CLI) and five matching labels, kept for
anything the owner wants visible outside the repo. They are NOT the planning
tracker — skills must not file planning tickets there.
