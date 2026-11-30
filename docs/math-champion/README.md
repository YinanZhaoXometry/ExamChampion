# Math Champion: the planning documents, archived

These are the planning documents of **Math Champion**, the owner's earlier
app (Hong Kong Olympiad and school mathematics, P1–S6). Its code was merged
into Exam Champion on 2026-11-30 (phase 6,
`.scratch/phase-6-merge-math-champion/`), and these files came along as
written.

They describe the standalone app as it stood on 2026-11-23. Read them for
what the 數學 features mean and why they are built the way they are — the
code and its comments cite their ids (`AD-n`, `FR-n`, `B-n`) — not for the
layout of this repo:

- Routes: `/home`, `/book`, `/bank`, `/practice`, `/print`, `/settings` are
  now `/math`, `/math/book`, `/math/bank`, `/math/practice`, `/math/print`,
  `/math/settings`. `/admin` kept its path.
- Names: its `src/lib/auth` is now `src/features/auth`; its `AGENTS.md`,
  `.scratch/` tracker, CI and gate scripts did not come over. This repo's
  `AGENTS.md`, `CONTRIBUTING.md` and `docs/project-structure.md` are the
  live ones.
- Sign-in: its Google-only-plus-email setup is now one instance shared with
  語文 (`src/features/auth/index.ts`).

What is here:

- `product/prd-math-champion/` — the PRD (`prd-math-champion.md`), its
  addendum, reviews and run state; `product/initiative-math-champion.md`.
- `architecture/math-champion/` — the architecture spine
  (`architecture-math-champion.md`, decisions `AD-1`…`AD-12`) and its
  reviews.
- `reviews/phase1-code-review.md`.
- `deployment.md` — Vercel deploy and the credentials guide for the Google,
  R2 and AI keys; written for the standalone app, the keys are the same ones
  this app reads (AGENTS.md §State truth).

Its glossary is merged into `docs/GLOSSARY.md` (the section 數學).
