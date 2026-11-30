# Phase 6: merge math-champion into exam-champion

Status: built and merged to `main` on 2026-11-30 (branch
`phase/6-merge-math-champion`, worktree `../exam-champion-phase-6`, both
removed after the merge), on the owner's word of the same day, verbatim:
"可以没问题可以合并，记住迁移 env 里的环境变量过去". The env keys were
ported before the merge (issue 06) and checked again on it: eleven keys in
the main checkout's `.env.local`, each line identical to math-champion's. No
BMad epic: repo engineering (docs/agents/issue-tracker.md, "A Phase without a
BMad epic").

## Why

The owner asked on 2026-11-30 whether this repo and math-champion could be
merged. Exam Champion mirrors math-champion's stack and layout, so the merge
is the way to have one sign-in and one deploy for both subjects. The owner's
decisions, verbatim:

- "要 Google 登录,不记 IP"
- "现在都没有线上数据，但是如果math-champion的env写入了一些环境变量可以顺便移植过来"

On math-champion's working tree (107 uncommitted paths) the owner said only
"1. math-champion 的工作区没落盘": neither commit nor drop. It typechecked
and passed its 65 tests as found, so it came in as one commit of its own
(`git commit-tree` snapshot of the working tree, parent math-champion `main`
8e4e57f); that repo was not written to.

## What the merge does

1. `git merge --allow-unrelated-histories` of that snapshot into
   `phase/6-merge-math-champion`: 32 add/add conflicts, 138 files added.
2. Process and tooling stay this repo's: AGENTS.md, README.md, `_bmad/`,
   vitest/drizzle/next/tsconfig/eslint configs, `pnpm-lock.yaml` (re-resolved).
   Not taken from math-champion: `.github/workflows/ci.yml`,
   `scripts/check-gate-sync.sh` and the `spec` / `gate-sync` / `db-contract`
   scripts (they run a gate chain this repo does not have, and this repo has
   no remote), its `next-env.d.ts` (ignored here).
3. Hand-merged: `package.json` (this repo's pins + the ai, aws-sdk, katex,
   mermaid, remark/rehype dependencies + `seed:demo`), `.gitignore`,
   `.env.example`, `src/env.ts`, `src/db/index.ts` (the DbClient / DbTx /
   DbExecutor types), `src/db/schema.ts`.
4. The Sheet's tables are renamed `sheets` / `sheet_items` (code and
   migration `0007_sheet_tables.sql`, written as RENAME so every row stays;
   its snapshot is drizzle-kit's, obtained by generating the two halves —
   old names added, then removed — because drizzle-kit needs a TTY to answer
   a rename prompt).
5. `user.role` and the sixteen 數學 tables arrive in `0008_math_champion.sql`
   (generated).
6. One auth instance (`src/features/auth/index.ts`): email + password as
   before, Google when `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are both
   set; `role` as an additional field with `input: false`; the hooks keep
   blanking IP address and user agent and nulling the image. The name is no
   longer forced to the email: Google's display name is kept, the app's own
   card still sends the email, and `shownName` (pure, tested) never shows an
   address in the 題庫. math's `src/lib/auth` is gone; its imports point at
   `@/features/auth`.
7. The 數學 screens live under `/math` (`src/app/math/(user)/…`, `home/`
   becomes `/math`), so `/print` stays 語文's; `/admin` keeps its path; math's
   `(auth)/login` is dropped and the Google button joins this repo's card.
   Route literals in 24 of math's files follow; `href="/"` in its headers
   becomes `/math`.
8. `src/env.ts`: the 數學 keys are optional. `src/lib/storage` and
   `src/lib/ai` check theirs where they are used. The eleven values were
   appended to `.env.local` in this worktree and in the main checkout
   (`DATABASE_URL` and `BETTER_AUTH_*` untouched).
9. Docs: AGENTS.md (What this is, Commands, State truth, Architecture),
   CONTRIBUTING.md (§1, §2, §4, §5), README.md, docs/project-structure.md,
   docs/GLOSSARY.md (math's nine terms, section 數學),
   docs/agents/issue-tracker.md. Math's planning documents are archived as
   written under `docs/math-champion/` (README.md there says what moved);
   its root `GLOSSARY.md` is merged into docs/GLOSSARY.md.

## Decisions that are the coach's (open to the owner's veto)

- `/math` as the 數學 prefix, and `/math` (not `/math/home`) for its home.
- The app boots without the 數學 keys; Google is hidden, not a crash.
- A user's name is Google's or the email address; the 題庫 shows 匿名 for an
  address.
- "Math Champion" stays as written inside two 數學 screens (its home header,
  its printed sheet): a branding call.
- Sign-in lands on `/list` for everyone; each subject's screens link to the
  other (數學 in the 語文 header, 語文 in the 數學 home nav).
- Page titles: the 數學 layout sets 數學 | Exam Champion, /admin its own.

## Verification (2026-11-30)

- `pnpm typecheck`, `pnpm lint`: clean. `pnpm test`: 147 tests in 17 files.
- An independent read-only review of the worktree (A–J: route literals,
  this repo's own code, auth imports, client components, optional keys,
  conflict markers, CSS assumptions, the docs against the disk, next.config,
  package.json) found three things worth fixing, all fixed: `textModel()`
  was called outside the `try` in `src/features/goals/reco.ts`, so a missing
  `AI_API_KEY` skipped the rule-order fallback (now inside; a test covers
  it); a blank optional key (`KEY=`) failed validation for the whole app
  (now reads as unset); stale comments and three stale lines in the map.
- `pnpm db:generate` after 0008: "No schema changes".
- Migrations 0007 and 0008 applied to a copy of the dev database
  (`exam_champion_p6`, made with pg_dump); `exam_champion` untouched. Rows
  kept: sheets=3, sheet_items=6, shengzi=6.
- Dev server on the copy (port 3006): every 語文 and 數學 screen 200 signed
  in, 307 to `/login?callbackURL=…` without a cookie; the login card offers
  Google; `/api/auth/sign-in/social` answers an accounts.google.com URL with
  the client id and the callback; the dev user (role user) gets 無權限 at
  `/admin`, the seeded demo admin gets the backend; `pnpm seed:demo` runs;
  a Sheet preview and its marking view read the renamed tables.

Not verified: the last step of Google sign-in (a real Google account), and
the server actions that write 數學 rows from the browser (only their pages
and the seed were exercised).
