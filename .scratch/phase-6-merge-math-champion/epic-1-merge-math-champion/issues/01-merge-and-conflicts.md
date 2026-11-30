# 01: the merge and its conflicts

Status: done (2026-11-30)

Bring math-champion in with its history, keeping this repo's process and
tooling.

## What was done

- `git worktree add ../exam-champion-phase-6 -b phase/6-merge-math-champion`.
- math-champion's working tree snapshotted as a commit object (parent: its
  `main` 8e4e57f) through a temporary index with `--work-tree`; verified
  against the disk (836 paths, no difference). math-champion not written to.
- `git merge --allow-unrelated-histories`: 32 add/add conflicts resolved
  (ours: AGENTS.md, README.md, `_bmad/`, configs, layout, root page, proxy,
  migrations meta; by hand: package.json, .gitignore, .env.example, env.ts,
  db/index.ts, db/schema.ts, auth/index.ts, auth/schema.ts).
- Dropped from math-champion: `.github/`, `scripts/check-gate-sync.sh`, its
  two migration files and their snapshots, `next-env.d.ts`, `src/lib/auth`.

## Comments

- The snapshot commit is `bc251d7` (also in the worktree's git dir as
  `P6_WIP_COMMIT`); MERGE_HEAD names it while the merge is open.
