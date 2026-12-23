# Contributing

Process path for Exam Champion. Hard constraints and commands live in
[AGENTS.md](AGENTS.md); the directory map is
[docs/project-structure.md](docs/project-structure.md).

## 1. Planning docs: reading order

The brief, the PRD, and the stage-1 planning tree all exist (2026-11-25/26);
the architecture row does not, by the owner's call. BMad writes planning
documents into `docs/`: inside the active initiative's folder when one is
set, directly in `docs/` otherwise. Read them in this order before touching
a feature. Today: row 1 is
`docs/brief-exam-champion/brief-exam-champion.md`, row 2
`docs/prd-exam-champion/prd-exam-champion.md`, row 3
`docs/initiative-exam-champion-stage-1/tickets/epic-shengzi-list/ux-shengzi-list/`
(`DESIGN.md`, then `EXPERIENCE.md`; the other epics get UX runs before their
stories), row 5 replaces the missing row 4 for now: the refined epics under
`docs/initiative-exam-champion-stage-1/tickets/` plus the Matt Pocock
`.scratch/` tree cut from them.

| # | Read | Why | Written by |
| --- | --- | --- | --- |
| 1 | `brief-<slug>/brief-<slug>.md` | Product brief | `bmad-agent-analyst` |
| 2 | `prd-<slug>/prd-<slug>.md` | PRD. New product or multi-Phase only | `bmad-agent-pm` |
| 3 | `ux-<slug>/DESIGN.md`, then `EXPERIENCE.md` | UX. Only if the product has a UI | `bmad-ux` |
| 4 | `architecture-<slug>/architecture-<slug>.md` | Architecture spine, decisions `AD-n` | `bmad-architecture` |
| 5 | `.scratch/phase-<N>-<slug>/epic-<M>-<slug>/` | `spec.md`, `epic.md`, `issues/` | `/to-spec`, `/to-tickets` |

`bmad-architecture` reads a ticket first. BMad's own help says that with no
initiative file yet, `bmad-agent-po` writes it before architecture.

For the 數學 features (in since phase 6, 2026-11-30) it is one place:
`docs/math-champion/README.md` says what is archived there and what changed;
then that app's PRD and spine, whose `FR-n`, `AD-n` and `B-n` its code cites.

Per-area vocabulary and decision records:
[docs/agents/domain.md](docs/agents/domain.md).

## 2. Environment setup

Nothing needs installing to read or edit the planning docs. The app itself
(Phase 1 onward) needs `/opt/homebrew/bin/pnpm install` once after cloning or
merging app code, and a `.env.local` with `DATABASE_URL` and
`BETTER_AUTH_SECRET` (template: `.env.example`; AGENTS.md §State truth). The
數學 features add optional keys — Google sign-in, R2, AI — and run without
them; where each one comes from is `docs/math-champion/deployment.md`. The
package manager is pnpm, pinned by `packageManager` in `package.json`;
`pnpm import` converted the npm lockfile when this repo moved over
(2026-11-29). These are the versions verified on this machine:

```bash
git --version                    # 2.45.0
uv --version                     # 0.11.16  (~/.local/bin/uv)
/opt/homebrew/bin/pnpm --version # 10.14.0 (a standalone 10.9.0 also sits at ~/Library/pnpm; bare `pnpm` works)

# App checks (from package.json; agent sessions: /opt/homebrew/bin/pnpm):
pnpm test && pnpm typecheck && pnpm lint
pnpm dev                         # the screen is /list (port 3000)

# Dev seeds (each idempotent; seed:auth comes first, the others hang their
# rows on the dev user it makes; pnpm takes script arguments without `--`):
pnpm seed:auth && pnpm seed:dev && pnpm seed:sheet recall
pnpm seed:demo                 # 數學 demo data; makes its own admin demo account

# Where BMad writes its output:
uv run _bmad/scripts/resolve_config.py --project-root . --key core.output_folder
#   {project-root}/docs

# Project skills and where each came from:
pnpm dlx skills list
```

The commands that install the project skills (run on 2026-11-24 via npx;
pnpm form since the repo moved to pnpm). Each skill is recorded in
[skills-lock.json](skills-lock.json):

```bash
pnpm dlx skills add bmad-code-org/BMAD-METHOD/skills/core-tools --skill '*' -y
pnpm dlx skills add bmad-code-org/BMAD-METHOD/skills/method --skill '*' -y
pnpm dlx skills@latest add mattpocock/skills -y
```

Then run `bmad setup` through the `bmad` skill, and check
`output_folder` in `_bmad/config.toml` afterwards (see Gotchas).

Critical warnings:

- **Always `uv run` for anything under `_bmad/`.** Bare `python3` here is 3.9.5 and the scripts stop with `Python 3.11+ is required`.
- **In agent sessions, call `/opt/homebrew/bin/{node,npm,npx}` by absolute path.** Bare `node`, `npm`, and `npx` fail with `command not found: _nvm_lazy_load`. Bare `pnpm` works (a standalone 10.9.0 at `~/Library/pnpm`), but the repo pins `pnpm@10.14.0` — prefer `/opt/homebrew/bin/pnpm`.
- **Commit on `main` before the first worktree.** With no commits, `git worktree add … -b` creates an orphan branch.
- **`_bmad-output/` must not come back.** BMad's default output folder is `{project-root}/_bmad-output`; this repo points it at `{project-root}/docs` in `_bmad/config.toml`.
- **Critical warnings:** env files stay out of git (`! .env.example` is the
  only exception); the app's env var contract is registered in AGENTS.md
  §State truth (`DATABASE_URL`, since 2026-11-27).

## 3. Workflow

### Ownership

- **BMAD** owns product vision, UX, and the architecture spine, all in `docs/`.
- **Matt Pocock skills** own assumption stress-testing, specs, vertical-slice issues, TDD, and review, all in `.scratch/` (local markdown, no GitHub Issues).

| Scope | Path |
| --- | --- |
| Small bug, one session | worktree → `/diagnosing-bugs` (if bug) → `/tdd` → `/implement` → `/code-review` → merge and cleanup |
| Feature, single Phase | `bmad-agent-analyst` → (`bmad-ux` if UI) → `bmad-architecture` → `/grill-with-docs` → `/to-spec` → `/to-tickets` → `/tdd` → `/code-review` |
| New product, multi-Phase | full pipeline, including `bmad-agent-pm` (PRD) before UX and architecture |

The names above are the skills installed in `.agents/skills/`. BMad 6.13.0-next
has retired `bmad-product-brief` and `bmad-prd` (Gotchas), and there is no
`/diagnose` or `/to-issues` here: the skills are `/diagnosing-bugs` and
`/to-tickets`.

### Phase → Epic → Issue

All tracking is local under `.scratch/`, committed to git. Epics restart at 1
inside each Phase.

```text
.scratch/
└── phase-<N>-<slug>/
    └── epic-<M>-<slug>/
        ├── spec.md          # complete user stories & technical spec
        ├── epic.md          # slice table, parallel groups, status overview
        └── issues/
            ├── 01-<slug>.md # Status tracked inline
            └── 02-<slug>.md
```

Full conventions: [docs/agents/issue-tracker.md](docs/agents/issue-tracker.md).

**Parallel planning rule.** When planning a Phase, check module boundaries in
the architecture spine (`architecture-<slug>/architecture-<slug>.md`). Mark
independent Epics or slices in `epic.md` as **parallelizable** only when their
code boundaries do not conflict; serialize dependent slices.

### Per session

1. **Plan on the main checkout.** Read the spine and the relevant decision
   records before deciding anything. Commit the spec and its issues on `main`:
   a worktree only sees committed files.
2. **Create a worktree before any code.** Never implement on `main`.
3. **Build through the issues.** Take the lowest-numbered open issue, set its
   `Status:`, then `/tdd` → `/implement` → `/code-review` inside the worktree.
   Point the session at the spec, the issue, and the decision by path rather
   than paraphrasing them.
4. **Merge and clean up** as soon as the merge into `main` is verified.
5. **Record what bit you.** New gotchas go in section 6, dated, as symptom →
   root cause → rule.

### Git worktree lifecycle

Every Phase and every bugfix gets a standalone worktree beside the repo.

```bash
# Phase
git worktree add ../exam-champion-phase-<N> -b phase/<N>-<slug>

# Bugfix
git worktree add ../exam-champion-fix-<slug> -b fix/<slug>

# Parallel lane inside a Phase: branch off the Phase branch, merge back into
# the Phase branch first
git worktree add ../exam-champion-phase-<N>-<lane> -b phase/<N>-<slug>/<lane> phase/<N>-<slug>

# After the merge into main is verified: immediately
git worktree remove ../exam-champion-phase-<N> && git branch -d phase/<N>-<slug>
```

## 4. Current state (2026-12-23)

- **Phase 16 built and merged (2026-12-23; requested the same day).** The
  model character — 查字's 田字格 and the 抄寫 Sheet's model row — is set in
  自由香港楷書 (Free HK Kai 4700 V1.02, CC BY 4.0), the Kai of 《常用字字形表》
  (the owner: 「你帮我把字体改一下，改成我上面说的这个支持香港字形的字
  体」; stage-1 PRD OQ-4 answered). `.kai-char` names it first, the system Kai
  behind it. `scripts/build-free-hk-kai.py` cuts the official TTF into 304
  WOFF2 slices with a `unicode-range` each (`public/fonts/free-hk-kai-v1.02/`,
  served immutable), so a page fetches only the slices of the characters it
  shows; 228 glyphs have their overlapped contours merged so the synthetic
  bold strokes them solid; 列印 awaits `document.fonts.ready`. Spec and
  issues: `.scratch/phase-16-free-hk-kai/`. No migration; on production
  since the push of 2026-12-23 (the owner's order 「帮我推一下」).
- **Phase 14 built and merged (2026-12-22; requested the same day).** The
  List is Traditional (the owner: 「始终记住，我加入字库的永远都是繁体字，
  以及展示给用户的也是繁体字」): one converter, `toTraditional`
  (`src/features/list/traditional.ts`, OpenCC through `opencc-js`, server
  side only), turns Simplified into the Hong Kong form — words read as words
  — and keeps Traditional exactly as typed (a Traditional-only character
  vouches for its text). It runs on every 語文 write path: 查字's input,
  新增生字詞, 批量貼上, 編輯, and a hint from the 字庫 or the preview;
  duplicates are decided on the Traditional text. Stage-1 PRD RULE-8 says it.
  The browser walk found the preview printing a hint as typed (Simplified)
  after the save; `updateShengziHint` now returns the hint as stored and the
  field, the note and the paper show it. The coach's defaults (the Hong Kong
  forms, the kept list, the known limit) are in AGENTS.md §What this is and
  the spec. Spec and issues: `.scratch/phase-14-traditional-only/`. No
  migration; not on production (it waits with phases 11–13 on the Neon step).
- **Phase 13 built and merged (2026-12-22; requested the same day).** 查字,
  the character lookup (the owner: 「就是一个输入框：你可以输入一个或者多
  个文字，点击查询。它会依次查询，把查询到的结果依次列在下面，用大字、方
  格里的粗体字显示」): `/lookup`, under 語文 after 字庫 — one input, 查詢,
  and each Chinese character in the order typed as a model character, large
  and bold in a 田字格 in system Kai. It displays and looks nothing up; the
  pinyin the Sheet prints above each box is left out, because pinyin-pro
  reads a character on its own by frequency (§6). 自動加入字庫: a switch on
  the screen, on by default (`user_settings.lookup_auto_add`, migration
  0012) — each looked-up character the List lacks becomes a one-character
  未會 生字詞 under 我的年級, through the list domain's `insertShengziRows`;
  with it off, a button adds the lookup's new characters. Stage-1 PRD RULE-1
  gained its one exception (the child looks at these), and FR-16 and FR-17
  were added. The coach's defaults are listed in AGENTS.md §What this is.
  Spec and issues: `.scratch/phase-13-lookup/`. Not on production: migration
  0012 waits with 0010 and 0011 (§6, the proxy rule). Found on the way and
  left as it was: a single-character 生字詞 prints its 默寫 prompt from the
  same isolated reading (§6), which the owner's pinyin correction on the
  preview already covers.
- **Phase 12 built and merged (2026-12-07, `69afe5a`; ordered 2026-12-06).** The owner's
  list on the 列印練習紙 page and on 批改, as written. 一鍵選字: one button on
  the picker ticks a saved count of 未會 生字詞 (`user_settings.sheet_pick_count`,
  migration 0011, changed on 設定). A 默寫 Sheet packs its words side by side
  and wraps them — the two-column grid that stage 1 drew for 抄寫, which
  默寫 inherited and phase 8's smaller block left spread over the page, is
  gone from 默寫; the 抄寫 Sheet keeps it — and each page of the 語文 Sheet
  draws its own 14mm margin: the preview page prints with an `@page` of its
  own that says `margin: 0`, because a print dialog set to no margins
  overrides whatever `@page` asks for (§6). 批改: the words are tiles several
  to a row; a card of /marking offers 刪除 and links to the Sheet's preview,
  as the marking view's header does. The coach's defaults are listed in
  AGENTS.md §What this is. Spec and issues:
  `.scratch/phase-12-sheet-pick-marking/`. Not on production: with phase
  11's, migrations 0010 and 0011 have to reach Neon before this code deploys
  (§6, the proxy rule). Found on the way and left as it was: the 數學 sheets
  rely on the global `@page` margin and would lose it the same way.
- **Phase 11 built and merged (2026-12-06, `ddfb3ba`).** The gap review of
  2026-12-05 (the owner:
  「我感觉我的理解跟我的实际需求与实际做出来的有差距」) and their two answers
  turned both halves. 數學 leads on paper (the owner: 「紙上为主」): `/math`
  opens on a 列印練習 card and the 學習本's detail pane prints first; 單題死磕
  stays as the screen option (`docs/adr/0001-math-leads-on-paper.md`). 語文's
  已會 is no longer the end: a known 生字詞 returns on a 默寫 Sheet as 待複習,
  marking moves it along the coach's schedule (3, 7, 14, 30 days, then 穩固),
  標回未會 sets one back by hand, and a pinyin correction is kept on the
  生字詞 (migration 0010 — the List reads its columns, so apply it before the
  first request). The owner's child reads pinyin (「普教中，读得懂」), so the
  默寫 prompt stays. Spec and issues:
  `.scratch/phase-11-paper-first-review/`. Out of scope, as the review found
  them: 我的年級 living on `/math/settings`, recommendations over private
  questions, 批量重練, editing questions in `/admin`, the AI key, the HK
  glyph forms (OQ-4, parked). Not on production at the day's end: migration
  0010 has to reach Neon before this code deploys, and the Neon connection
  was blocked (§6, the proxy rule).
- **Phases 8–10 built (2026-12-03).** Same day, on the owner's orders; not
  listed here until 2026-12-06. 8: 我的年級 as a setting, the Sheet as one
  row per 生字詞 (a 14mm 田字格 per character, its pinyin above it), 每字寫幾遍
  (migration 0009). 9: the synapse design system and the `AppShell` sidebar
  (phase 7's header bar is gone), a login card that names the product, the
  landing at `/`; its regression — the sidebar hid 數學 from 語文 screens —
  was fixed the same day. 10: the 字庫 follows 我的年級 and has no grade
  filter. The owner's words are in AGENTS.md §What this is.
- **Phase 7 built (2026-12-01).** Stage 3, the shell of the merged app, is
  merged on `main`: every signed-in screen of 語文 and 數學 wears one header
  bar — the screen's name, its own actions, the subject switch 語文｜數學,
  the user corner with the name and 登出 — over a subject nav row, so 題庫
  and the 列印練習 list are one tap from every 數學 screen and 登出 is on
  every screen; the app is Exam Champion in every tab title and on the
  訂正單; the colors the design retired are replaced (a unit test guards
  them); the strings on the 數學 screens name no requirement and no
  transaction; a missing or failed page answers in Traditional Chinese.
  Routes, the landing (`/list`) and everything below the shell are unchanged.
  Spec and issues: `.scratch/phase-7-app-shell/`. Left for a 數學 spine: the
  Traffic Lights are told by color alone, the 練習 toast overlaps the bar for
  its few seconds; the developer page `/math/dev/md` stays until the owner
  decides.
- **Phase 6 built (2026-11-30).** The owner's earlier app math-champion is
  merged in: its `main` plus its working tree as found, as one commit; that
  repo was not written to. The 數學 features (題庫, 學習本, practice and
  Traffic Lights, Print Sessions, Exam Goals, settings, the AI agent, the
  Learning Transition engine) sit beside 語文, under `/math/…` and `/admin`,
  with one sign-in: email and password, and Google when its keys are set; no
  IP address or user agent is stored. The Sheet's tables are `sheets` and
  `sheet_items` (migration 0007); `user.role` and the 數學 tables arrived in
  0008. Neither app had production data, so nothing was migrated. The
  owner's decisions and the coach's defaults of the day are listed in
  AGENTS.md §What this is. Spec and issues:
  `.scratch/phase-6-merge-math-champion/`. Found on the way and left for the
  owner: "Math Champion" is still written inside two 數學 screens (its home
  header, its printed sheet), and the landing page after sign-in is 語文's
  for everyone. Stage 3 settled both: the strings are gone, and the landing
  stays `/list` by decision (no door page).
- **Phase 5 built (2026-11-28).** Sign-in and ownership are merged on
  `main`: `/login` (登入 and 註冊 in one card), a session on every screen and
  action, one List per user, the 生字詞's text unique within a user. The
  owner's first run is two steps: sign up with your email, then claim the
  rows stage 1 left without a user —
  `pnpm claim:legacy you@example.com`. A 生字詞 whose text you already
  have is not claimed and is named by the command; merge those by hand.
  Found on the way and kept out of the phase: a stage-1 defect in marking
  (`.scratch/bug-marking-after-text-edit/`).
- **Phase 4 built (2026-11-27).** The recall kind of Sheet (默寫) is merged
  on `main`: the 練習種類 switch on the picker, a hint kept on the 生字詞
  and printed with every asked character hidden, three prompt flags on the
  preview, the ASCII page title and the 列印 button. Verified on paper (the
  page printed to PDF from headless Chrome) and in headless Chrome. Phase 5
  (sign-in and ownership) is specified in `.scratch/phase-5-users/` and
  waits to be built. Found on the way: a stage-1 defect in marking
  (`.scratch/bug-marking-after-text-edit/`).
- **Stage 2 opened (2026-11-27).** The owner ordered it in one line — the
  recall kind of Sheet and multi-user login — and answered none of the
  follow-up questions, so the stage-2 PRD
  (`docs/prd-exam-champion-stage-2/`) and the tree under
  `docs/initiative-exam-champion-stage-2/` stand on coach defaults, each
  tagged in the PRD and recorded in the initiative's Notes. Two epics in
  build order: epic-recall-sheet (phase 4) then epic-users (phase 5); each
  has its UX run beside it. The stage-1 initiative is closed; the active
  initiative is now stage 2.
- **Stage 1 built end to end (2026-11-27).** All three epics are merged on
  `main`: 字庫 (`/list`, phase 1), 列印 (`/print`, phase 2), 批改
  (`/marking`, phase 3) — PRD FR-1 to FR-7. Dev database: local Postgres@17
  (`exam_champion`); the Neon swap and Vercel deployment wait on the owner.
  Open: OQ-4 (glyph forms, affects the printed sheet's font choice).
- **Planning through refined epics.** Exam Champion (owner, 2026-11-24,
  renamed from `chinese-champion`) is dedicated to learning across all Hong
  Kong primary school subjects. The brief (2026-11-25), the stage-1 PRD
  (2026-11-25), and the initiative with three refined epics plus the three
  UX runs (2026-11-26/27) exist under `docs/`. The architecture spine run
  was declined (2026-11-26); the stack decision (math-champion's) is
  recorded in epic 1's memlog and AGENTS.md.
- **Workflow exercised end to end, four times.** analyst → pm → po → ux →
  tdd/implement → code-review ran for stages 1 and 2, phases 1 to 4. The
  spec/issues pipeline lives in `.scratch/phase-{1,2,3,4}-*/`; BMad epics
  stay at the planning altitude (mapping recorded in
  docs/agents/issue-tracker.md).
- **First commit landed 2026-11-24.** The workflow setup is committed on
  `main` (`41651bc`).
- **BMad writes to `docs/`;** the active initiative is
  `initiative-exam-champion-stage-3` (`_bmad/custom/config.user.toml`) since
  2026-12-01; it was led by a UX run, not a PRD (stage 3 opened 2026-12-01 on
  the owner's "开始"). Stage 1's initiative is closed; stage 2's is built.

## 5. Code boundaries

| Module | Owns | Writes | Governed by |
| --- | --- | --- | --- |
| `src/features/auth/` | sign-in: the auth library's four tables (schema, `user.role`), the auth instance (email + password, and Google when its keys are set; no image, no IP address, no user agent stored), the session read (`requireUser`, and `requirePageUser` for pages; the user's id, email, name and role), the browser client, the /login card and its pure form seams, the names shown for a user (the 題庫's; the page shell's corner) | writes only its own tables; sets no other domain's data | stage-2 PRD FR-12, RULE-5, RULE-6 (the provider widened by the owner, 2026-11-30); UX spines `ux-users/`; math-champion AD-4 |
| `src/features/list/` | the 生字詞 record: schema, queries, entry and hint validation/parse (pure seam; since phase 14 every text and hint goes through the domain's `toTraditional` first), view/filters, dialogs and pills; the Simplified-to-Traditional converter itself (`traditional.ts`, OpenCC, server side only — `traditional.test.ts` walks the client components' imports) and the paste split `parseTokens` (`tokens.ts`, read on the client) | the only write path to a 生字詞's text, 年級 and hint outside the Sheet preview (server actions: add single/batch, update, remove; since phase 13 also `insertShengziRows`, not an action, which 查字's actions call with characters they have checked) | PRD FR-1 to FR-3, RULE-1 to RULE-3, RULE-8; stage-2 PRD FR-10; UX spines `ux-shengzi-list/`, `ux-recall-sheet/`; glossary |
| `src/features/lookup/` | 查字 (phase 13): the lookup seam (which characters a lookup takes, in what order, what it skips, which are new to a List; pure — the typed text is Traditional first, since phase 14, converted whole before it is split), its server actions (`lookupChars`, `addLookedUp`, `setLookupAutoAdd`) and the screen (the input, the switch, the 田字格 results) | a 生字詞 only through the list's `insertShengziRows` — one-character, 未會, under 我的年級; the user's 自動加入字庫 through the settings writer `setLookupAutoAdd` | PRD FR-16, FR-17, RULE-1's one exception, RULE-3, RULE-5, RULE-8; glossary (查字, 自動加入字庫, 繁體) |
| `src/features/sheet/` | the Sheet: print-session schema (kind, status), the printed hint (`printedHint`, flags; pure seams), session planning, layout (`layoutRecall` packs a 默寫 page, `layoutSheet` counts a 抄寫 one), pinyin, marking seam (`markingTargets`), picker-model and picker, preview blocks, the marking view, the session card | print sessions and items (create, pinyin, kind; delete since phase 12, which leaves every 生字詞 as it is); a 生字詞's hint from the preview only (the save returns the hint as stored — Traditional, phase 14 — and `useSavedLine` shows that, never the text as typed); its state (marking, RULE-3); the user's 一鍵選字數量 (`updateSheetPickCount`) | PRD FR-4 to FR-7; stage-2 PRD FR-8 to FR-11, RULE-4, RULE-8; UX spines `ux-sheet-print/`, `ux-marking-loop/`, `ux-recall-sheet/` |
| `src/app/` | route shells (`/login`, `/list`, `/lookup` since phase 13, `/print`, `/print/[id]`, `/marking`, `/marking/[id]`, redirect, loading skeleton), `api/auth/[...all]` (the library's one HTTP entry), `proxy.ts` (the cookie glance), the page shell and its pure model (the bar with the subject switch and the user corner, the subject nav, on every signed-in screen), the root not-found and error pages, `retired-values.test.ts`, global layout; the 數學 shells that came with phase 6: `math/` (`/math`, `/math/book`, `/math/bank`, `/math/practice/[questionId]`, `/math/print`, `/math/print/[sessionId]`, `/math/settings`), `(admin)/admin`, `api/agent/chat`, `api/uploads/presign` | — | UX spines (DESIGN.md tokens; `ux-app-shell/` for the shell); RULE-2; math-champion AD-4 for `/admin` |
| `src/features/bank/`, `book/`, `practice/`, `print/`, `goals/`, `settings/`, `agent/`, `transitions/`, with `src/lib/` and `src/components/` | 數學, as math-champion built it: its tables, its server actions and writers, the Learning Transition seam each change goes through, the AI and storage seams, the Markdown and diagram renderers | its own tables only; reads the user through `@/features/auth`. Since phase 12 `settings/` holds 語文's 一鍵選字數量 too, written by `setSheetPickCount` outside the transition, and since phase 13 語文's 自動加入字庫, likewise by `setLookupAutoAdd` | Math Champion's PRD and spine, archived under `docs/math-champion/` (`FR-n`, `AD-n`, `B-n`) |

The rules bind from the first line of code (they did: PRD RULE-1 to RULE-3
are cited in the epic and the spec). The list domain owns the 生字詞 and its
hint; the sheet domain reads the List and writes a hint only through its own
server action, which runs the list's `validateHint`; the lookup domain
(phase 13) reads the List and files a character in only through the list's
`insertShengziRows`. Keep the per-directory
owner lines in
[docs/project-structure.md](docs/project-structure.md) in step with this
table. The 數學 code reads the session the same way, through the library
directly (`auth.api.getSession`), as math-champion wrote it.

## 6. Gotchas

New entries land here, dated: **<symptom>** (<date>): <root cause>. <imperative
rule.>

- **A hint typed in Simplified printed Simplified after it was saved**
  (2026-12-22): the preview's `useSavedLine` set its "saved value" to the
  text as typed, and the paper prints that value — while the database had
  the Traditional form `validateHint` had converted it to (phase 14). A
  server action that changes the text on the way in (a trim, a conversion)
  returns the text as stored, and the hook requires it (`{ ok: true; saved }`
  — a save that forgets it does not type-check). The first cut named the
  field `hint` in the action and read `saved` in the hook, which an optional
  field let through the type check: make such a field required.
- **OpenCC rewrites good Traditional words when it is run on everything**
  (2026-12-22): `s2hk` on every input turned 攀岩 → 攀巖, 長征 → 長徵, 東涌 →
  東湧, and the Hong Kong step rewrote 衛生 → 衞生 and 溫習 → 温習. Converting
  only on a "Simplified-only" glyph lost 以后 and 什么, whose characters are
  both scripts' glyph. The rule in `traditional.ts`: a character the reverse
  (`t2cn`) conversion changes is Traditional only and vouches for its text,
  which is kept; a character that converts on its own says Simplified was
  typed; a short list of characters Hong Kong writes as themselves is never
  rewritten. Change the rule there, nowhere else.
- **Big5 is not a test for "used in Traditional"** (2026-12-22): Python's
  `big5` codec (Big5-2003) encodes 万, 体, 儿 and 听; its level 1 still has
  儿, 听, 坏 and 愿, old characters that share a Simplified glyph. Classify
  with OpenCC's two directions, not with an encoding.
- **A comment tripped the "no client import" guard** (2026-12-22): a regex
  over the whole file matched `entries.ts` in a doc comment. Match import
  specifiers only, and walk the graph: a client component may reach the
  converter through a file that is neither client nor server — a `"use
  server"` file is the wall (Next keeps its imports on the server). Plant a
  client file that imports the seam to see the guard fail before trusting
  it.
- **`grep -rn x src --include=*.ts` fails in zsh** (2026-12-22):
  `zsh: no matches found: --include=*.ts` — the shell globs the pattern
  before grep sees it, and an `&&` chain after it never runs. Quote it:
  `--include='*.ts'`.
- **`psql -Atc "insert … returning id"` is not just the id** (2026-12-22):
  the command tag `INSERT 0 1` follows the row, so the "id" fed to the next
  statement is not a uuid. Read it back in a second statement.
- **`node`, `npm`, `npx` fail with `command not found: _nvm_lazy_load`**
  (2026-11-24): the interactive shell defines them as functions that call
  nvm's lazy loader, which is not defined in a non-interactive agent shell. A
  function wins over `PATH`, so prepending the Homebrew directory does not
  help. In agent sessions call `/opt/homebrew/bin/{node,npm,npx}` by absolute
  path.
- **`pnpm run <script> -- args` hands `--` to the script** (2026-11-29): npm
  strips the first `--` before forwarding; pnpm does not —
  `pnpm seed:sheet -- recall` received `--` as its first argument and ran the
  copy seed, and `pnpm claim:legacy -- x@y` received `--` as the email. Write
  arguments directly after the script name: `pnpm seed:sheet recall`. A
  custom dev port: `pnpm dev -p 3006` or `PORT=3006 pnpm dev`.
- **`npx skills add mattpock/skills` fails with `SKILLS_GIT_AUTH_FAILED`**
  (2026-11-24): there is no GitHub account named `mattpock`. The owner is
  `mattpocock`, and the CLI reports a missing repository as an authentication
  failure. Use `mattpocock/skills`.
- **`bmad setup` never asks where to put output, and an empty
  `_bmad-output/` appears** (2026-11-24): BMad 6.13.0-next ships no
  configuration questions, so setup writes the template default
  `output_folder = "{project-root}/_bmad-output"` and creates that folder.
  Hand-edit `output_folder` in `_bmad/config.toml` to `{project-root}/docs`
  and delete the empty `_bmad-output/`. Setup never changes an existing value,
  so the edit survives later runs.
- **BMad output does not split into `docs/product/`, `docs/design/`,
  `docs/architecture/`** (2026-11-24): BMad has one output folder and groups
  work by initiative. Everything for one body of work sits together in
  `docs/<initiative-folder>/`, or loose in `docs/` when no initiative is
  active; a split by document type is not something its configuration can
  express. Point `core.output_folder` at `docs/` and expect the initiative
  layout.
- **`bmad-product-brief`, `bmad-prd`, `bmad-create-epics-and-stories` are not
  found** (2026-11-24): BMad 6.13.0-next retired them
  ([retired.toml](.agents/skills/bmod-method/retired.toml)). Use
  `bmad-agent-analyst` for a brief, `bmad-agent-pm` for a PRD, and
  `bmad-agent-po` for epics and stories.
- **A BMad script stops with `Python 3.11+ is required`** (2026-11-24): bare
  `python3` here is 3.9.5 and has no `tomllib`. Run everything under `_bmad/`
  with `uv run`, which provisions the interpreter.
- **The first `git worktree add … -b <branch>` produces a branch with no
  history** (2026-11-24): on a repository with no commits git prints
  `No possible source branch, inferring '--orphan'` and creates an orphan
  branch unrelated to `main`. Make the first commit on `main` before creating
  any worktree.
- **`_bmad/scripts/__pycache__/` shows up untracked after any BMad script
  runs** (2026-11-25): `uv run` imports the helper modules under
  `_bmad/scripts/` and Python writes their bytecode cache beside them.
  `__pycache__/` is in `.gitignore` since 2026-11-25; never stage the folder.
- **A command held in a shell variable fails with
  `no such file or directory: uv run …`** (2026-11-25): the agent shell is
  zsh, which does not split an unquoted `$VAR` into words, so the whole
  string becomes one command name. Put the command in a function,
  `m() { uv run … "$@"; }`, or write it out each time.
- **A shell helper keeps only the first word of a free-text argument**
  (2026-11-27): `a() { tool --workspace "$1" --type "$2" --text "$3"; }`,
  called as `a ws --type event --text 'many words'`, writes only `many` —
  `$3` is the first word of the quoted string and the rest is lost. Take the
  workspace, then pass the flags through whole:
  `a() { ws="$1"; shift; tool --workspace "$ws" "$@"; }`.
- **Pages never hydrate when the dev server is opened as `127.0.0.1`**
  (2026-11-27): Next 16 blocks its dev resources (`/_next/hmr`, the dev
  font) for every host outside `allowedDevOrigins`, which names the
  `localhost` forms only. The server logs `Blocked cross-origin request to
  Next.js dev resource /_next/hmr from "127.0.0.1"`, the HMR socket never
  connects, React never hydrates, and every button stays dead while the HTML
  looks fine. Open `http://localhost:<port>`; use `127.0.0.1` only for `curl`.
- **A script's first click is silently undone** (2026-11-27): React attaches
  to a page in stages, so a click that lands right after the first element
  carries its fiber keys (`__reactFiber…`) reaches no handler — a radio
  toggles natively and the first re-render puts it back. When driving the
  app with a script, wait for the fiber keys and then about a second before
  the first click.
- **The printed page shows an input's raw value** (2026-11-27): a browser
  prints a form control as typed, whatever the page computes beside it. On
  a recall Sheet the hint input holds 學校 and the paper must show □校, so
  the input is `print:hidden` and a `print-only` static text carries the
  computed hint (`.print-only` lives in `globals.css`).
- **The dev overlay shows a red "1 Issue" on `/print` and `/marking`**
  (2026-11-27): it is the `uncached data during prerendering` warning for a
  direct database read outside `<Suspense>` with `cacheComponents` on — dev
  only, the pages render on request. Reading request data does not make it
  leave (phase 5 tried: the session read did not). A screen that can show
  nothing before it knows the session declares itself a blocking route,
  `export const instant = false`, as the warning's own third way says; the
  five signed-in screens do, and the warning is gone. A bonus: a forged or
  expired cookie then gets a real 307 to `/login`, where `/list`, which
  awaits `searchParams` first, answers 200 with the redirect inside the
  stream.
- **A server action called from a screen whose session is gone must not be
  redirected by the proxy** (2026-11-27): the action fetch then receives a
  page instead of an answer and the browser logs `An unexpected response
  was received from the server` — the action never ran (nothing was
  written) and the screen just sits there. The proxy lets requests that
  carry the `Next-Action` header through; the action answers `unauthorized`
  itself and the screen goes to /login through `goToSignIn`. The same
  happens when an action calls `redirect()` itself: the answer is a page
  the caller cannot read. Actions refuse; pages redirect.
- **`drizzle-kit generate` stops with "Interactive prompts require a TTY
  terminal" on a renamed table** (2026-11-30): the kit asks whether a table
  was created or renamed, and an agent shell has no TTY to answer;
  `generate --custom` is no way around it, since its snapshot is a copy of
  the previous one and the rename stays pending. Write the migration by hand
  and take the snapshot from two generated halves: add the new names beside
  the old (one `generate`), remove the old (a second), keep the second
  snapshot with its `prevId` set to the one before, and fold the two SQL
  files into one hand-written file. `0007_sheet_tables.sql` is the example.
- **A rewrite over the whole tree changed files it was not meant for**
  (2026-11-30): a route rewrite meant for the files a merge added ran on
  every match under `src/`, and seven of this repo's own files came out
  pointing at `/math/…`. Scope a rewrite to a list you have read: the files
  `git status` shows as added by the merge, never a grep over the tree; and
  read `git diff` before `git add`.
- **A feature schema that imports the auth instance's index breaks
  `drizzle-kit generate` with "Cannot read properties of undefined"**
  (2026-11-30): `@/features/auth` is the better-auth instance, which imports
  `@/db`, which imports the schema being read, so the cycle leaves the
  `user` table undefined by the time a foreign key needs it (and the
  better-auth banner appears in the generate output). A schema file imports
  tables from `@/features/auth/schema`, never from the index.
- **`git checkout --ours -- <path>` left the conflict markers in the file**
  (2026-11-30): during a merge the paths still read as unmerged, so the
  working file kept both sides. Write the resolved file, or take the stage
  you want with `git show :2:<path>` / `:3:<path>`, and `git add` it.

- **A Chinese pill in an `auto` grid track collapses to one character a line**
  (2026-12-01): when a grid row is over-constrained, an `auto` track shrinks
  to its min-content — and Chinese text breaks between any two characters, so
  the 語文 and 數學 pills of the page shell went vertical on a phone. Put
  `whitespace-nowrap` on anything that must not break, and `min-w-0` on the
  neighbour that should scroll instead.
- **An item with room to spare still vanished from a grid row** (2026-12-01):
  the user corner's `auto` column kept only the corner's min-content (a name
  that may shrink contributes zero), so an admin's name disappeared beside the
  extra link while the free space went to the `1fr` track. When two things
  share a row and the right one must size to its content, lay that row out as
  a flex row (`justify-between`) and flatten it into the grid from the wider
  breakpoint with `md:contents`.
- **A root `not-found.tsx` that reads the session logs "runtime data during
  prerendering"** (2026-12-01): `/_not-found` is prerendered like a page.
  `export const instant = false` is honoured there too, as on the signed-in
  screens, and the warning goes. Read the log a minute after the edit: the
  first request still shows the old one.
- **A root title template doubles every literal title** (2026-12-01): with
  `title: { template: "%s | Exam Champion" }` in the root layout, a page that
  still says `title: "登入 | Exam Champion"` renders the suffix twice. A page
  sets its short name; one that must not take the template (the 語文 Sheet
  preview's ASCII title, RULE-4) sets `{ absolute: "Exam Champion" }`.
- **A signed-in screen in headless Chrome needs the cookie, not the form**
  (2026-12-01): sign in through the library's own HTTP entry
  (`POST /api/auth/sign-in/email` with an `origin` header), take the cookie
  from `set-cookie`, and set it over the DevTools protocol
  (`Network.setCookie`, domain `localhost`) before the first navigation.
  Then open `http://localhost:<port>` so the page hydrates, wait about two
  seconds, and click through `Runtime.evaluate`. A step list with single
  quotes inside does not survive zsh on a command line: pass it as
  `"$(cat <<'EOF' … EOF)"`. And `sips -c` crops from the centre, not the
  top: read the whole screenshot.

- **`pnpm build` stops on `/login` with "uncached or runtime data during
  prerendering"** (2026-12-01; present since phase 5, found in phase 7's
  sweep): the page awaited `searchParams` and was never made a blocking
  route, so no production build had passed while the dev server — where the
  route renders on request — showed nothing wrong. Any route that reads
  request data, the sign-in page and the root `not-found.tsx` included,
  declares `export const instant = false`. Run `pnpm build` before a merge
  that adds or moves a route: the dev server does not catch this.
- **A migration comes out as `0010_lucky_river_moon.sql`** (2026-12-06):
  drizzle-kit invents a tag when it is given none, and writes it into
  `_journal.json` and the snapshot's name — renaming the `.sql` afterwards
  leaves the journal pointing at a file that is gone. Name it at the source:
  `pnpm db:generate --name review_stage` gives `0010_review_stage.sql`. A
  hand-added statement (a backfill) goes after the generated ones and ends
  with `--> statement-breakpoint`; drizzle-kit will not overwrite it.
- **A script's click lands on the first button that reads the same, one row
  too early** (2026-12-06): phase 11's walk meant to set 圖書館 back to 未會
  and flipped 一鳴驚人, the first 已會 row — the rest of that run then
  "verified" a path that had no due word in it. Find the row first (the `li`
  whose first span is the word), then its button; and read the database after
  each step to see which row moved.
- **`grep -rn "x" src --include=*.ts` answers `no matches found:
  --include=*.ts` and runs nothing** (2026-12-06): zsh expands an unquoted
  `*` in any word of the command, and with no matching file it aborts the
  whole command. Quote the flag — `--include='*.ts'` — as any word carrying
  `*`, `?` or `{}`.
- **`res.getSetCookie is not a function` in a Node script** (2026-12-06): the
  method sits on the headers — `res.headers.getSetCookie()` — and it is the
  one way to read several `set-cookie` lines from a sign-in response.
- **The 訂正單 needs no click to be printed from a script** (2026-12-06): on
  `/math/print/[sessionId]` the print view `#print-sheet` is always in the
  DOM — hidden on screen, shown by `@media print` — so the DevTools protocol's
  `Page.printToPDF` (with `preferCSSPageSize`) on that page gives the same
  paper 「📚 合訂列印」 would, one A4 page per question; `pdfinfo` counts the
  pages and `pdftotext -layout` reads them.
- **A server action can be called straight from a script** (2026-12-06): its
  id is in `.next/dev/server/server-reference-manifest.json` (the entry whose
  `exportedName` is the function's, under `filename`). `POST` the page's URL
  with `Next-Action: <id>`, `Accept: text/x-component`,
  `Content-Type: text/plain;charset=UTF-8`, an `origin` header and the
  session cookie, and the body a JSON array of the arguments; the RSC reply
  carries the action's return value. This is the way to reach what the
  screen offers no button for — phase 11 used it to fire 完成批改 twice at
  one Sheet at once and read one `ok` and one `already_marked`.
- **Neon answers `write CONNECTION_CLOSED` again** (2026-12-06): Clash Verge
  came back from a restart without the `DOMAIN-SUFFIX,neon.tech,DIRECT` rule,
  although the global merge file still carries it — the core's controller
  (`curl --unix-socket /var/run/clash-verge-service/users/501/verge-mihomo.sock
  -H "Authorization: Bearer <its secret>" http://localhost/rules`) listed 516
  rules and none named neon. The runtime config is root-owned: nothing but the
  owner's 重新激活 in the Verge UI — or re-selecting the profile — puts the
  rule back. Ask for that click. Do not switch the proxy's mode or patch its
  config to get past it. Until then no migration reaches Neon.
- **`main` runs against Neon from the main checkout** (2026-12-06): its
  `.env.local` points at production, so once a phase whose pages read new
  columns is merged, every run on `main` and every deploy of it fails until
  the phase's migration has reached Neon. Apply the migration there first —
  the migrator with `prepare: false` against the pooled URL, run from the
  main checkout so its `src/db/migrations` is the one read — then deploy.
  Phase 12 adds migration 0011 to the same wait (2026-12-07).

- **The printed Sheet began at the paper's edge** (2026-12-06): `@page {
  margin: 14mm }` does print 14mm — from headless Chrome it does — but a
  print dialog whose margins are set to none overrides whatever `@page` asks
  for, and that is what the owner's dialog was set to. A margin the paper
  must keep is drawn by the page itself: that page prints with `@page {
  margin: 0 }` and pads its own page boxes. `@page` cannot be scoped by a
  class, so the 語文 Sheet's preview page renders its own `@page` in a
  `<style>`; the 數學 sheets still print on the global 14mm.
- **A field is missing on the first load after an edit** (2026-12-06): after
  `queries.ts` gained a column, the first request to the page that reads it
  rendered from the old query — the row had no `sheetPickCount` — and the
  next refresh had it. Seen twice in one phase, on the dev server only; the
  cause was not run down. Reload once before trusting a first look at an
  edited server module, and walk a phase's last check on `pnpm build` +
  `pnpm start`, which cannot be stale.
- **`Page.printToPDF`'s margin parameters do not override `@page`**
  (2026-12-06): with `preferCSSPageSize` the page's own margins win, so a
  dialog set to no margins cannot be reached through the parameters. Force it
  from outside — inject `@page { margin: 0 !important }` — and compare
  `pdftotext -bbox` of the two PDFs with `cmp`. The parameters want doubles:
  an integer `0` is refused. With `displayHeaderFooter: true` and no page
  margin, no header or footer prints.
- **`Network.setCookie` fails with `Sanitizing cookie failed` on a
  production build** (2026-12-06): without `BETTER_AUTH_URL` the library
  names its cookie `__Secure-better-auth.session_token` in production, and
  the `__Secure-` prefix needs `secure: true` on the cookie set over
  DevTools; the dev server's `better-auth.session_token` does not.
  `localhost` takes a Secure cookie.
- **`psql -c` with several statements answers only the last** (2026-12-06):
  `psql -Atc "select …; select …"` prints the last statement's rows alone,
  which reads as if the first ones returned nothing. One `-c` per statement.
- **A multi-line `node -e '…'` edit dies with `parse error`, and a
  line-indexed edit lands one line low** (2026-12-06): zsh parses the script's
  braces and quotes before node sees them — feed a script on stdin (`node
  - <<'EOF' … EOF`). And `lines.splice(n, …)` takes a 0-based index while
  anchors read from a 1-based listing: every replacement in the directory map
  landed one line low and kept the old line. Read `git diff` before the
  commit; a helper that takes a line number subtracts the one itself.
- **pinyin-pro reads a character on its own by frequency** (2026-12-22):
  `pinyin("了")` is `liǎo`, `乾` is `qián`, `還` is `huán` — right for the
  idiom it learned, wrong for the word a child meets (了然 excepted). In a
  生字詞 the neighbours pick the reading (銀行 → yín xíng); a single character
  has none, and `polyphonic: true` gives one reading too. So 查字 prints no
  pinyin above its glyph, and a one-character 生字詞 — which 自動加入字庫
  now makes common — prints its 默寫 prompt from that isolated reading,
  until the owner corrects it on the preview (it is saved on the 生字詞).
- **Chrome takes `Kaiti TC Regular` at every weight** (2026-12-22): the
  family ships Bold and Black faces (`fc-list` shows them in the asset
  `Kaiti.ttc`), but `CSS.getPlatformFontsForNode` reports
  `STKaitiTC-Regular` for 400, 700, 800 and 900 alike — the bold on 查字's
  glyphs is the browser's synthetic one, which reads cleanly at 100px. To
  see which face a page really uses, ask the protocol, not the CSS:
  `CSS.enable` needs `DOM.enable` first, then `DOM.getDocument` →
  `DOM.querySelector` → `CSS.getPlatformFontsForNode`.
- **A synthetic bold strokes overlapped contours hollow** (2026-12-23):
  自由香港楷書 draws 242 of its glyphs as contours that overlap (飛 is one).
  At 400 they render as meant; under the browser's synthetic 700 the
  overlapped strokes come out as outlines — found on 查字 in the first walk
  of phase 16, although each slice drew exactly as the source TTF did. The
  build merges them (skia-pathops' `simplify`, the call ufo2ft's
  remove-overlaps makes) and checks every merged glyph by its ink
  (`scripts/build-free-hk-kai.py`). The slices report to
  `CSS.getPlatformFontsForNode` as `Free HK Kai 4700 (web)`, a character
  they lack as `Kaiti TC`.
- **fontTools re-stamps `head.modified` when it saves** unless the font was
  loaded with `recalcTimestamp=False`: two builds then differ only in the
  slices the clock ticked on — 15 of 304 in one run — which looked like a
  non-deterministic compressor. With it off the build gives the same bytes,
  which a folder served immutable needs.
- **A print before a lazily loaded font arrives prints the fallback.** The
  slices load on demand, so the Sheet preview's 列印 awaits
  `document.fonts.ready` — resolved once every face the page uses has
  loaded — raced with a 3s timeout, before `window.print()`.
- **A tab shares the browser's cookies** (2026-12-22): a session cookie set
  with `Network.setCookie` on one page target is on every target of the same
  profile, so a "signed out" check in a second tab is signed in. Call
  `Network.clearBrowserCookies` on it before the navigation — or believe
  `curl -s -o /dev/null -w '%{redirect_url}' http://localhost:<port>/<path>`,
  which needs no browser.

## 7. AI agent collaboration rules

One owner, who plans and commits on the main checkout, plus agent sessions
that implement in worktrees. Coordination state is committed files on `main`:
a worktree cannot see anything else, so if it is not committed it does not
exist.

- **Never build on the main checkout.** Every Phase and every bugfix runs in a
  standalone `git worktree`; remove the worktree and branch right after the
  merge into `main` is verified.
- **Store all BMAD outputs in `/docs`**, never `_bmad-output/`. Track specs,
  epics, and issues locally under
  `.scratch/phase-<N>-<slug>/epic-<M>-<slug>/` (no GitHub Issues), restarting
  Epic numbering at 1 per Phase and parallelizing independent slices when
  architecture boundaries allow.
- **One pipeline per scope.** Never run BMad's and the Matt Pocock skills over
  the same scope.
- **Precise-path adds on the shared main checkout.** `git add <exact paths>`,
  never `-A` or `.`. Leave foreign uncommitted work alone: never commit,
  delete, or overwrite it.
- **Update the directory map in the same commit** that adds or moves a
  directory ([docs/project-structure.md](docs/project-structure.md)).
- **Carry decision IDs.** Reference spine `AD-n` and ticket `R<n>` by ID in
  specs and issues; never paraphrase them into a prompt without the path.
- **Use glossary terms verbatim** ([docs/agents/domain.md](docs/agents/domain.md))
  in code, docs, and issues. A ticket contradicting a decision or the glossary
  is surfaced, never silently overridden.
- **Check names against what is installed.** Before a doc or a plan names a
  skill, confirm it is in `.agents/skills/` (`pnpm dlx skills list`).
  Retired and renamed skills are listed in
  [retired.toml](.agents/skills/bmod-method/retired.toml).
- **Same-named skills at user scope win in ZCode.** Where a Matt Pocock skill
  is also installed under `~/.agents/skills/`, that copy is the one ZCode
  loads; the project copy in `.agents/skills/` serves other agents and other
  machines. Update both when a skill changes.
