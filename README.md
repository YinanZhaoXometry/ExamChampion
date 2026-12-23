# Exam Champion

**香港小學練習** — a study app for Hong Kong primary-school families. The
parent keeps what the child has to learn in one place and prints it as
practice on paper; the child writes by hand, the parent marks it, and the app
brings back whatever is still not known.

It began on 2026-11-24 with 生字詞 — remembering the new words of Chinese
Language, first under the name `chinese-champion`. 數學 joined on 2026-11-30,
from the owner's earlier app Math Champion.

## What it does

The parent signs in — email and password, or Google — and each user's List
and Sheets are their own. Two subjects share one sidebar:

| | 語文 (Chinese Language) | 數學 (Mathematics) |
| --- | --- | --- |
| **Keep** | **字庫**: the child's 生字詞, filed under 我的年級, each 未會 or 已會 — and 待複習 or 穩固 once it is known | **題庫**: questions by grade and topic, with 奧數 as a row of its own; **學習本**: the questions picked to practise |
| **Practise** | **列印練習紙**: an A4 Sheet of the chosen words — 抄寫, with a model character to copy, or 默寫, with pinyin and a hint only — 每字寫幾遍 1–5, 一鍵選字 for a saved number of words | **列印練習**: a printed set with its 訂正單 to grade; 單題死磕 on screen is the optional route |
| **Mark** | **批改**: tap the words still not known; they return on the next Sheet, and known words come back for review on a schedule | Traffic Lights and Mastery follow every question; Exam Goals count the days down |
| **Look up** | **查字**: type one or more characters and see each one large and bold in a 田字格 | The AI agent reads a photo of a question (識題提取) and writes variants (變式題) |

語文 runs as one loop: **字庫 → 列印練習紙 → 批改**, and what the marking
found not known goes back to 字庫 for the next Sheet.

## Screenshots

A 抄寫 Sheet on its preview page — pinyin above every 田字格, the model row
over the rows to write in:

![A 抄寫 Sheet: pinyin above every 田字格, the model character over two empty boxes to write in](docs/assets/screenshot-sheet-copy.jpg)

| 字庫, the List | 查字, the character lookup |
| --- | --- |
| ![字庫 · 小三: fifteen 生字詞, each with its state](docs/assets/screenshot-list.jpg) | ![查字: ten characters, each large and bold in a 田字格](docs/assets/screenshot-lookup.jpg) |

| 列印練習紙, the picker | 數學, the home |
| --- | --- |
| ![The picker: 抄寫 or 默寫, 每字寫幾遍, the words to tick](docs/assets/screenshot-sheet-picker.jpg) | ![數學: an Exam Goal countdown, the 列印練習 card, a recommendation](docs/assets/screenshot-math-home.jpg) |

<details>
<summary>More screens: a 默寫 Sheet, 批改, 題庫</summary>

| A 默寫 Sheet | 批改, the Sheets to mark |
| --- | --- |
| ![A 默寫 Sheet: pinyin and the hint slot above every box, no model character](docs/assets/screenshot-sheet-recall.jpg) | ![批改: two Sheets as cards, 去批改, 預覽 and 刪除 on each](docs/assets/screenshot-marking.jpg) |

![題庫: the question bank](docs/assets/screenshot-math-bank.jpg)

</details>

## Tech stack

- **Next.js 16** (App Router) with **React 19** and **TypeScript** in strict
  mode; **Tailwind CSS 4** on the synapse design token set.
- **PostgreSQL** through **drizzle-orm** and **postgres.js**; migrations are
  generated with drizzle-kit and committed.
- **better-auth** for email and Google sign-in; **pinyin-pro** for the pinyin;
  **opencc-js** to turn what a user types in Simplified into Traditional.
- **vitest** for the unit tests; **pnpm** as the package manager.

## Local development

You need Node 24, pnpm 10.14.0 (pinned by `packageManager` in `package.json`)
and a local PostgreSQL 17 with a database called `exam_champion`. Everything
below runs from the repo's root.

```bash
# 1. Dependencies — once after cloning, and after a merge that changed them
pnpm install

# 2. The database — the local Postgres service and its database, once
brew install postgresql@17                   # if it is not on the machine yet
brew services start postgresql@17            # `brew services list` shows it
createdb exam_champion                       # if the database does not exist yet

# 3. Environment — .env.local from the template, pointing at the LOCAL database
cp .env.example .env.local
#    DATABASE_URL=postgresql://<your-mac-user>@localhost:5432/exam_champion
#    BETTER_AUTH_SECRET=$(openssl rand -base64 32)
#    The optional keys (Google sign-in, R2, AI) can stay out: the app boots
#    without them.

# 4. Migrations, then the dev seeds (each idempotent; seed:auth comes first)
pnpm db:migrate
pnpm seed:auth                               # the dev user the other seeds use
pnpm seed:dev && pnpm seed:sheet recall      # one 生字詞, one 默寫 Sheet (optional)
pnpm seed:demo                               # 數學 demo data (optional)

# 5. The dev server
pnpm dev
```

Then open **http://localhost:3000** and sign in at `/login` — with the dev
seed's account (its address is in `scripts/dev-user.ts`, its password in
`scripts/seed-auth.ts`) or by signing up with any email and password. The
landing is `/`; once signed in the app's front door is `/list` (字庫).

Worth knowing:

- **Open the dev server as `localhost`, never `127.0.0.1`.** Opened as
  `127.0.0.1` the pages render but never hydrate, so every button stays dead.
- A warning from the sign-in library that its **base URL is not set** is
  normal in development; it is set only in production (`BETTER_AUTH_URL`).
- **`DATABASE_URL` decides which database you are on.** Production is a Neon
  Postgres project. Local development must point at the local database: a
  `.env.local` left pointing at Neon runs the local app on production data,
  and a migration not yet applied there fails every page that reads its column.
- Another port: `pnpm dev -p 3006`. The production build, locally:
  `pnpm build && pnpm start`.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | The dev server on port 3000 |
| `pnpm build` · `pnpm start` | The production build, and serving it |
| `pnpm test` · `pnpm typecheck` · `pnpm lint` | vitest, `tsc --noEmit`, eslint — run all three before committing |
| `pnpm db:generate --name <slug>` | Generate a migration from a change to the schema (`src/db/schema.ts`) |
| `pnpm db:migrate` | Apply the migrations to the database `DATABASE_URL` names |
| `pnpm seed:auth` · `seed:dev` · `seed:sheet [recall]` · `seed:demo` | Dev seeds, each idempotent |
| `pnpm claim:legacy <email>` | One-time: the rows that predate sign-in become that user's |

## Configuration

Everything is read from `.env.local` (never committed; `.env.example` is the
template) by one zod-validated file, `src/env.ts`. Two keys are required; the
rest switch a feature on and the app boots without them.

| Key | Required | For |
| --- | --- | --- |
| `DATABASE_URL` | yes | The Postgres connection string — the local database in development, Neon in production |
| `BETTER_AUTH_SECRET` | yes | Signs the session cookie |
| `BETTER_AUTH_URL` | no | The deployed origin; leave it out in development |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | no | Google sign-in, offered only when both are set |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_BASE_URL` | no | Cloudflare R2, for the images the AI agent reads |
| `AI_API_KEY`, `AI_BASE_URL`, `AI_VISION_MODEL`, `AI_TEXT_MODEL` | no | BigModel GLM, for 識題提取 and 變式題 |

The full table — what reads each key and when it was registered — is AGENTS.md
§State truth; where each credential comes from is
`docs/math-champion/deployment.md`.

## Testing

`pnpm test` runs the unit tests with vitest: each feature's pure functions —
the lookup seam, session planning, the review schedule, the shell's model —
with no database and no browser. There is no end-to-end suite: a phase ends
with `pnpm build` and a walk of the changed screens by hand, in a browser
against the local database — the recipe for the signed-in walk is in
CONTRIBUTING §6.

## Deployment

The app runs on Vercel, with its functions near the database, against a Neon
Postgres. It is deployed from the main checkout with the Vercel CLI, and **a
migration is applied to Neon before the code that reads it is deployed** —
a deploy that outruns its migration fails the pages that read the new column.
`docs/math-champion/deployment.md` is the step-by-step guide (written for
Math Champion; the keys and the steps are the same), and CONTRIBUTING §4
records what is on production today and what is waiting.

## Project layout

The annotated map, kept current with every change, is
[docs/project-structure.md](docs/project-structure.md).

```
src/app/            The routes — pages and API routes — the page shell and the proxy
src/features/      One folder per domain: list, lookup, sheet, auth, settings,
                    and 數學's bank, book, practice, print, goals, agent, transitions
src/db/             The drizzle client, the schema (aggregated from the features), the migrations
src/components/ui/  The shadcn subset on the design token set
public/fonts/       自由香港楷書 as WOFF2 slices, for the model character (built by
                    scripts/build-free-hk-kai.py, never edited by hand)
docs/               Planning: the brief, the PRDs, the glossary, the ADRs, the directory map
.scratch/           The issue tracker: a spec, an epic and issues for each phase
```

## Documentation

| Where | What it holds |
| --- | --- |
| [AGENTS.md](AGENTS.md) | The rulebook: hard constraints, commands, the env-var contract, and what each phase built |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Reading order, environment setup, the worktree and tracker workflow, current state, code boundaries, gotchas |
| [docs/project-structure.md](docs/project-structure.md) | The annotated directory map |
| [docs/GLOSSARY.md](docs/GLOSSARY.md) | The terms, used verbatim in code, docs and issues |
| `docs/prd-exam-champion*/` | The requirements of the two stages so far (`FR-n`, `RULE-n`) |
| `docs/adr/` | Decision records |
| `docs/math-champion/` | Math Champion's planning, archived as written: its PRD, its architecture, its deployment guide |
| `docs/assets/` | The screenshots above |
| `.scratch/` | Specs, epics and issues, one folder per phase — there are no GitHub Issues |

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) first: planning-doc reading order,
environment setup, the per-session workflow, and current state. Work is
planned and tracked in `.scratch/`, built one phase per `git worktree`, and
merged to `main` once verified.

## Credits

The model character — the large character in a 田字格 on 查字 and on a copy
Sheet — is set in [自由香港楷書 (Free HK Kai)](https://freehkfonts.opensource.hk/download/),
the open-source Kai whose glyphs follow 《常用字字形表》 (the Hong Kong forms),
released under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) by
自由香港字型. It ships as WOFF2 slices under `public/fonts/free-hk-kai-v1.02/`,
beside the licence and a notice of the changes, built by
`scripts/build-free-hk-kai.py`.
