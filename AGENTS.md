# AGENTS.md

Guidance for AI agents working in this repository.

## What this is

**Exam Champion** (slug `exam-champion`, renamed from `chinese-champion` on
2026-11-24): dedicated to learning across all Hong Kong primary school
subjects. Only 语文 (Chinese Language) was set up until 2026-11-30, when
數學 (Mathematics) came in (Phase 6, below).

That was the owner's whole statement of 2026-11-24. The product brief exists
since 2026-11-25
(`docs/brief-exam-champion/brief-exam-champion.md`) and the PRD for the
first stage since 2026-11-25
(`docs/prd-exam-champion/prd-exam-champion.md`, FR-1 to FR-7): its
requirements are the build contract, and its Open questions name what each
one blocks. Stage 1 is cut into three refined epics under
`docs/initiative-exam-champion-stage-1/` (initiative requirements R1-R7 →
epic Requirements), each with its UX spines beside its ticket, and all
three are built and merged as of 2026-11-27: the loop 字庫 (`/list`) →
列印 (`/print`) → 批改 (`/marking`) implements FR-1 to FR-7. Epics 2–3
(sheet-print, marking-loop) shipped in phases 2–3. The architecture spine
run stays declined (2026-11-26): don't infer more scope from the name.
Product vision is BMad's job and lands in `docs/`.

Stack, by decision of 2026-11-26 (math-champion's, reuse where it fits):
Next.js 16 App Router, TypeScript strict, Tailwind 4, drizzle-orm +
postgres.js on Postgres, vitest. Dev runs against a local Postgres@17
database `exam_champion`; production points the same value at the owner's
Neon project.

Stage 2 (「第二版」) was opened on 2026-11-27 on the owner's one-line order
("继续做第二版"): the recall kind of Sheet (凭记忆写; stage-1 PRD FR-6) and
multi-user login (stage-1 OQ-7). Its PRD is
`docs/prd-exam-champion-stage-2/prd-exam-champion-stage-2.md` (FR-8 to
FR-15, RULE-4 to RULE-6, OQ-8 to OQ-10: ids continue stage 1's, so one id
means one thing across both) and its initiative is
`docs/initiative-exam-champion-stage-2/` (epic-recall-sheet = phase 4,
epic-users = phase 5; Phase numbers keep counting across initiatives). The
owner answered none of the questions put on 2026-11-27, so every design call
in the stage-2 PRD is a coach default tagged `[ASSUMPTION: ...]` until the
owner's read: build from a tagged line, never cite it as the owner's decision.

Phase 4 (the recall kind of Sheet, 默寫) is built and merged on `main` as of
2026-11-27: 練習種類 on the picker, a hint kept on the 生字詞, three prompt
flags. Phase 5 (sign-in: one user per List) is built and merged on `main` as
of 2026-11-28: `/login`, a session on every screen and action, one List per
user, `pnpm claim:legacy <email>` for the owner's first run.

Phase 6 (2026-11-30) brings in the owner's earlier app **math-champion**
(`/Users/zhaoyinan/Projects/Personal/math-champion`): its `main` plus its
working tree as found, as one commit. The 數學 features — 題庫, 學習本,
practice and Traffic Lights, Print Sessions, Exam Goals, settings, the AI
agent and the Learning Transition engine — live in this repo under `/math/…`
and `/admin`; math-champion itself was not written to and is no longer read
from. The owner's decisions of 2026-11-30, verbatim: "要 Google 登录,不记
IP" and "现在都没有线上数据，但是如果math-champion的env写入了一些环境变量可以顺便移植过来".
So: Google sign-in beside email and password, no IP address or user agent
stored, no data migration, and the Google, R2 and AI keys in `.env.local`.
Coach defaults of the same day, open to the owner's veto: the 數學 screens sit
under `/math` so that `/print` stays 語文's; the Sheet's tables are `sheets`
and `sheet_items`; the app boots without the 數學 keys; a user's name is
Google's or the email address and the 題庫 never shows an address; "Math
Champion" stayed as written inside two 數學 screens (its home header, its
printed sheet) until stage 3 took it up.

Stage 3 (opened 2026-12-01) is the shell of the merged app: every signed-in
screen wears one header bar (its name, its own actions, a subject switch
語文｜數學, the user corner) over a subject nav row, the app is Exam Champion
in every tab title and on the 訂正單, and a missing or failed page answers in
Traditional Chinese. It was led by a UX run, not a PRD
(`docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/`,
whose S1-S11 are the initiative's R1-R11), on the owner's one word "开始".
It takes up the last of phase 6's defaults above: the two "Math Champion"
strings go. The landing stays `/list` (no door page) and no route changes.
Phase 7 (2026-12-01) built it and merged it to `main` the same day:
`.scratch/phase-7-app-shell/`. The page shell is `src/app/_components/`
(its pure model, which subject a path belongs to and which nav item a screen
marks, is unit-tested); `src/app/retired-values.test.ts` reads `src` for the
colors and the name the design retired. The inside of the 數學 screens still
has no spine: their Traffic Lights are told by color alone.

Application code exists since Phase 1 (2026-11-27): see Commands below for
the stack and scripts, and docs/project-structure.md for the layout. The env
vars are in §State truth. Repo shape: single repo, single context. One
remote: `origin` = `https://github.com/YinanZhaoXometry/exam-champion`
(since 2026-12-04; the repo is the owner's renamed `math-champion`, whose
old `main` is preserved as the branch `math-champion-main`).

## Repo layout

Annotated map (canonical):
[docs/project-structure.md](docs/project-structure.md). Update it in the same
commit that adds or moves a directory.

    AGENTS.md              ← this file: hard constraints and commands
    CONTRIBUTING.md        ← reading order, env setup, workflow, gotchas
    README.md              ← intro + pointers only
    docs/                  ← all planning; also BMad's output folder
      agents/              ← per-repo config the engineering skills read
    .scratch/              ← the issue tracker: specs, epics, issues, committed
    .agents/skills/        ← 67 project skills, canonical copies (28 BMad + 39 Matt Pocock)
    .claude/skills/        ← relative symlinks into .agents/skills/
    _bmad/                 ← BMad runtime: config + scripts. Tooling, not docs

## Commands

Application commands (from `package.json`; install first with
`/opt/homebrew/bin/pnpm install`; the package manager is pinned by
`packageManager` in `package.json`):

    pnpm dev             # dev server (port 3000); the screen is /list. Open it as http://localhost:<port>:
                         # opened as 127.0.0.1 the pages never hydrate (CONTRIBUTING §6).
                         # Custom port: `pnpm dev -p 3006` or `PORT=3006 pnpm dev`.
    pnpm test            # vitest unit tests (each domain's pure seams)
    pnpm typecheck       # tsc --noEmit
    pnpm lint            # eslint
    pnpm db:generate     # drizzle-kit: generate migrations from src/db/schema.ts
    pnpm db:migrate      # drizzle-kit: apply migrations (needs .env.local)
    pnpm seed:dev        # dev seed: one hardcoded 生字詞, idempotent
    pnpm seed:sheet recall  # dev seed: one copy Sheet with two items; with `recall`, a 默寫 Sheet
    pnpm seed:auth       # dev seed: one throwaway sign-in user, idempotent (needs BETTER_AUTH_SECRET)
    pnpm seed:demo       # 數學 demo data (from math-champion): an admin demo account (the address and
                         # password are in scripts/seed-demo.ts), four public questions, a Study Book,
                         # a goal and the attempts; idempotent
    pnpm claim:legacy <email>  # one-time claim: the rows without a user become <email>'s (the owner's first run)

    git worktree add ../exam-champion-phase-<N> -b phase/<N>-<slug>    # Phase worktree
    git worktree add ../exam-champion-fix-<slug> -b fix/<slug>         # bugfix worktree
    git worktree remove ../exam-champion-phase-<N> && git branch -d phase/<N>-<slug>   # after merge to main

    uv run _bmad/scripts/resolve_config.py --project-root . --key core.output_folder   # where BMad writes
    pnpm dlx skills list      # project skills and their sources

## Hard rules

The symptom and root cause behind each rule:
[CONTRIBUTING.md](CONTRIBUTING.md), section 6.

- **Node tools by absolute path in agent sessions**: `/opt/homebrew/bin/{node,npm,npx}`. Bare `node`, `npm`, and `npx` fail. Bare `pnpm` works (a standalone 10.9.0 at `~/Library/pnpm`), but this repo pins `pnpm@10.14.0` (`packageManager` in `package.json`) — call `/opt/homebrew/bin/pnpm` in agent sessions.
- **pnpm does not strip `--`**: `pnpm seed:sheet -- recall` receives `--` as its first argument and runs the copy seed. Write arguments directly after the script name: `pnpm seed:sheet recall`.
- **Anything under `_bmad/` runs with `uv run`**, never bare `python3`: the scripts need Python 3.11+ and `python3` here is 3.9.
- **Never `_bmad-output/`.** BMad writes to `docs/` (`core.output_folder` in `_bmad/config.toml`).
- **Commit on `main` before the first worktree.** With no commits, `git worktree add -b` creates an orphan branch.
- **Never build on the main checkout.** Every Phase and every bugfix runs in a standalone `git worktree`; remove the worktree and branch right after the merge into `main` is verified.
- **`.scratch/` is the issue tracker**: committed, never ignored. No GitHub Issues.
- **One pipeline per scope**: never run BMad's and the Matt Pocock skills over the same scope.
- **Update the directory map in the same commit** that adds or moves a directory.

## Dev workflow

Process detail: [CONTRIBUTING.md](CONTRIBUTING.md). Tracker conventions:
[docs/agents/issue-tracker.md](docs/agents/issue-tracker.md).

> Store all BMAD outputs in `/docs`, never `_bmad-output/`. Track specs,
> epics, and issues locally under `.scratch/phase-<N>-<slug>/epic-<M>-<slug>/`
> (no GitHub Issues), restarting Epic numbering at 1 per Phase and
> parallelizing independent slices when architecture boundaries allow. Develop
> every Phase and every bugfix in a standalone `git worktree`, then remove the
> worktree and branch after merging to `main`.

BMad has one output folder (`core.output_folder` in `_bmad/config.toml`, set
to `{project-root}/docs`) and groups work by initiative. It writes
`docs/<initiative-folder>/…`, or loose folders in `docs/` when no initiative
is active, not separate `docs/product/`, `docs/design/`, `docs/architecture/`
trees.

Ownership: BMAD owns the product vision, UX, and architecture spine (in
`docs/`). The Matt Pocock skills own assumption stress-testing, specs,
vertical-slice issues, TDD, and review (in `.scratch/`).

## Agent skills

### Issue tracker

Local markdown under `.scratch/phase-<N>-<slug>/epic-<M>-<slug>/` (no GitHub Issues); status tracked inline. See [docs/agents/issue-tracker.md](docs/agents/issue-tracker.md).

### Triage labels

Default five roles (`needs-triage` / `needs-info` / `ready-for-agent` / `ready-for-human` / `wontfix`), written on the issue file's `Status:` line. See [docs/agents/triage-labels.md](docs/agents/triage-labels.md).

### Domain docs

Single-context, under `docs/`: `docs/GLOSSARY.md` and `docs/adr/`, created lazily. See [docs/agents/domain.md](docs/agents/domain.md).

## Architecture

No spine yet (the run was declined on 2026-11-26; it can be revisited). What
stands in for one: the PRD's Rules, the initiative's Constraints, the three
refined epics' Requirements, and epic 1's UX spines. If a spine is ever
written, it lands in `docs/` as decisions `AD-n`.

The 數學 features have a spine of their own, math-champion's: decisions
`AD-1`…`AD-12`, the PRD's FR-n and the spec's B-n that their code and
comments cite. It is archived as written, under `docs/math-champion/`
(`architecture/math-champion/architecture-math-champion.md`,
`product/prd-math-champion/`); it describes the standalone app, so its
routes (`/home`, `/book`, …) are the ones before phase 6 moved them under
`/math`.

## State truth

Two environment variables are required and twelve are optional, all read by
the one owner file `src/env.ts`
(zod-validated, server-only — never import it into a client component);
template in `.env.example`. `.gitignore` excludes `.env` and `.env.*`,
keeping only `.env.example`. Register each future variable here (key, owner
file, meaning) in the commit that first reads it. The optional twelve came
with the 數學 features (phase 6; `BETTER_AUTH_URL` excepted, phase 5): the
app boots without them, and the feature that needs one checks it where it
is used.

| Key | Required | Meaning |
| --- | --- | --- |
| `DATABASE_URL` | yes | The Postgres connection string (local Postgres@17 database `exam_champion` for dev; the owner's Neon project for production). Registered 2026-11-27. |
| `BETTER_AUTH_SECRET` | yes | Signs the sign-in session cookie (better-auth). Any long random string in dev — `openssl rand -base64 32` — and its own value in production. Registered 2026-11-27, phase 5 issue 01. |
| `BETTER_AUTH_URL` | no | The deployed origin (e.g. `https://…vercel.app`), for production. Unset in dev, where the library takes the origin from each request and warns about it once at start. Registered 2026-11-27, phase 5 issue 01. |
| `GOOGLE_CLIENT_ID` | no | Google sign-in, offered only when this and the next key are both set (`src/features/auth/index.ts`). The OAuth client comes from Google Cloud Console; its redirect URI is `<origin>/api/auth/callback/google`. Registered 2026-11-30, phase 6. |
| `GOOGLE_CLIENT_SECRET` | no | With the key above. Registered 2026-11-30, phase 6. |
| `R2_ACCOUNT_ID` | no | Cloudflare R2 (S3 API) for the images the 數學 agent reads (`src/lib/storage`, which refuses when a key is missing). Registered 2026-11-30, phase 6. |
| `R2_ACCESS_KEY_ID` | no | With `R2_ACCOUNT_ID`. Registered 2026-11-30, phase 6. |
| `R2_SECRET_ACCESS_KEY` | no | With `R2_ACCOUNT_ID`. Registered 2026-11-30, phase 6. |
| `R2_BUCKET` | no | The bucket's name. Registered 2026-11-30, phase 6. |
| `R2_PUBLIC_BASE_URL` | no | The bucket's own domain. Fixed once chosen: the URLs live inside the questions. Registered 2026-11-30, phase 6. |
| `AI_API_KEY` | no | BigModel GLM key for 識題提取 and 變式題 (`src/lib/ai`, which refuses when it is missing). Registered 2026-11-30, phase 6. |
| `AI_BASE_URL` | no | The OpenAI-compatible endpoint; defaults to `https://open.bigmodel.cn/api/paas/v4`. Registered 2026-11-30, phase 6. |
| `AI_VISION_MODEL` | no | Defaults to `glm-4.6v-flash`. Registered 2026-11-30, phase 6. |
| `AI_TEXT_MODEL` | no | Defaults to `glm-4.7-flash`. Registered 2026-11-30, phase 6. |
