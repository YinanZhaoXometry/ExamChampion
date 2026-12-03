# Project Structure

> **Drift rule:** update this map in the same commit that adds or moves a directory.

Legend: **exists** = on disk (2026-12-01) · **lazy** = created the first time
it is needed, by the tool named. Single repo, single context; no monorepo
split.

```text
exam-champion/
├── AGENTS.md                 exists  Hard constraints and commands. The rulebook agents load
├── CONTRIBUTING.md           exists  Reading order, env setup, workflow, gotchas
├── README.md                 exists  Intro + pointers only
├── .gitignore                exists  macOS junk, editor folders, __pycache__/, node_modules, .next, .env*;
│                                     keeps .env.example
├── .env.example              exists  Env template: DATABASE_URL, BETTER_AUTH_SECRET and the optional
│                                     BETTER_AUTH_URL, Google, R2 and AI keys (AGENTS.md §State truth)
├── drizzle.config.ts         exists  drizzle-kit: schema src/db/schema.ts → src/db/migrations
├── eslint.config.mjs         exists  eslint with eslint-config-next
├── next.config.ts            exists  Next.js config (scaffold default)
├── package.json              exists  pnpm (pinned by packageManager); scripts: dev, build, lint,
│                                     typecheck, test, db:generate, db:migrate, seed:dev, seed:sheet,
│                                     seed:auth, seed:demo, claim:legacy. The ai, aws-sdk, katex,
│                                     mermaid and remark/rehype dependencies are the 數學 features'
├── public/                   exists  Next.js static assets (scaffold defaults)
├── scripts/                  exists  seed-dev.ts (one hardcoded 生字詞), idempotent; seed-sheet.ts
│                                     (a Sheet with two items: a copy Sheet by default,
│                                     a recall Sheet with hinted 生字詞 under `recall`, idempotent);
│                                     seed-auth.ts (one throwaway sign-in account, idempotent);
│                                     dev-user.ts (that account, which every seed hangs its rows on);
│                                     seed-demo.ts (the 數學 demo, from math-champion: an admin demo
│                                     account, four public Mother Questions, a Study Book, a goal and
│                                     the attempts; makes its own account; idempotent);
│                                     claim-legacy.ts (the one-time claim: every row without a user
│                                     becomes the named account's; same-text rows are skipped and
│                                     named, to merge by hand)
├── src/                      exists  The app (Phases 1-6). Layout mirrors math-champion
│   ├── proxy.ts              exists  Next 16's middleware: a cookie-less visit to /list, /print,
│   │                             /marking, /math or /admin goes to /login?callbackURL=…; server
│   │                             actions pass through
│   ├── app/                  exists  Route shells: layout (lang zh-Hant; the title template
│   │   │                             `<name> | Exam Champion`), page (redirect), not-found.tsx and
│   │   │                             error.tsx (the root pages, in Traditional Chinese; phase 7),
│   │   │                             list/ (the 字庫 screen, loading skeleton), print/ (picker)
│   │   │                             and print/[id] (preview: copy or recall blocks), marking/ (list
│   │   │                             and view), login/ (the sign-in and sign-up card, Google when
│   │   │                             configured), api/auth/[...all]/route.ts (the auth library's
│   │   │                             one HTTP entry; not a page), api/agent/chat/route.ts and
│   │   │                             api/uploads/presign/route.ts (the 數學 agent's chat and its
│   │   │                             image uploads), math/ (the 數學 screens since phase 6:
│   │   │                             layout (children only) and (user)/ with page (the home:
│   │   │                             Exam Goal, countdown, recommendations), bank/ (題庫), book/
│   │   │                             (學習本, with the agent dock), practice/[questionId] (a Mother
│   │   │                             Question and its Variants), print/ (Print Session list) and
│   │   │                             print/[sessionId] (the printed 訂正單 and the grading),
│   │   │                             settings/ (grade, Mastery threshold), dev/md (a
│   │   │                             dev page for the Markdown renderer)), (admin)/admin/ (題庫管
│   │   │                             理後台: the layout re-checks the role and shows 無權限 otherwise)
│   │   ├── _components/              The page shell, not routes: shell-model (the pure
│   │   │                             seam: which subject a path belongs to, the grouped nav
│   │   │                             items with their icons — 語文 / 數學 with 奧數, the 管理
│   │   │                             group — and the search-aware item a screen marks; tested),
│   │   │                             app-shell (phase 9, the synapse sidebar: brand block, the
│   │   │                             groups, the avatar menu with 登出, the mobile drawer — all
│   │   │                             print-hidden), not-found-card. Beside layout.tsx,
│   │   │                             retired-values.test.ts reads the source for the colors and the
│   │   │                             name the design retired
│   │   └── globals.css + landing.css  Tailwind 4 CSS-first: the synapse token set (@theme inline)
│   │                                 and component layer (glass, gradient, eyebrow) over the
│   │                                 practice sheet's print CSS; landing.css is the landing
│   │                                 page's own dark skin, namespaced lp-*
│   ├── db/                   exists  index.ts: the single postgres.js + drizzle client and the
│   │   │                             DbClient / DbTx / DbExecutor types; schema.ts aggregates
│   │   │                             feature schemas; owned.ts: ownedRow, one row narrowed to
│   │   │                             its user (RULE-5)
│   │   └── migrations/               drizzle-kit output, committed (0000 table, 0001 enums,
│   │                                 0002 print sessions, 0003 Sheet kind + 生字詞 hint, 0004 the
│   │                                 auth library's four tables, 0005 the user on 生字詞 and
│   │                                 Sheets with the text unique per user, 0006 the 生字詞 id on
│   │                                 Sheet items with its one-time backfill, 0007 the Sheet's
│   │                                 tables renamed sheets / sheet_items, 0008 user.role and the
│   │                                 數學 tables)
│   ├── env.ts                exists  The single zod-validated env entry: every key of AGENTS.md
│                                   §State truth
│   ├── components/           exists  ui/ (phase 9: the shadcn subset ported from synapse —
│   │                             button, card, dialog, select… on the radix primitives) and the
│   │                             數學 renderers, from math-champion: question-markdown.tsx
│   │                             (Markdown with GFM, math and KaTeX) and mermaid-diagram.tsx
│   ├── lib/                  exists  utils.ts (phase 9: cn), the 數學 seams, from math-champion:
│   │                             ai/ (the BigModel GLM provider; refuses without AI_API_KEY)
│   │                             and storage/ (Cloudflare R2; refuses without the R2 keys)
│   └── features/
│       ├── list/             exists  The 字庫 domain: schema (pg enums, the text unique per
│       │                           user, hint), queries (by user), actions (server actions,
│       │                           the only write path to a
│       │                           生字詞 and its hint outside the Sheet preview), entries (pure seam: 生字詞 + hint
│       │                           validation), view (groupByGrade), filters, constants
│       │                           (年級, states, hint cap), components (dialogs, pills)
│       ├── auth/             exists  The sign-in domain (phase 5, merged with math-champion's in phase 6): schema (the auth library's user,
│       │                           session, account, verification; user.role), index (the auth instance:
│       │                           email + password, Google when its two keys are set; name = what the
│       │                           provider sends; image never stored; no IP or user agent
│       │                           stored), session (requireUser: the signed-in user — id, email,
│       │                           name and role — or null; requirePageUser: or a redirect to
│       │                           /login), client (the browser
│       │                           auth client; goToSignIn for an action that refused), forms
│       │                           (pure seams: the form
│       │                           check, the error wording, the callback path), display-name (pure
│       │                           seams: an email address is never shown as a name in the 題庫;
│       │                           the corner's name is Google's, else the address), queries (getUserRole,
│       │                           getUserDisplayNames for the 題庫), login-card (the Google button)
│       ├── sheet/            exists  The Sheet domain (phases 2-4; tables `sheets` and `sheet_items`
│                                   since phase 6): schema (a Sheet
│                                   with kind + items with pinyin snapshot, status enum),
│                                   actions (create session, update item pinyin, update a
│                                   生字詞's hint, completeMarking per RULE-3), queries and
│                                   actions scoped to the signed-in user, hint
│                                   (printedHint, needsHint, isFullyHidden, isNotAReading; pure seams),
│                                   pinyin (pinyin-pro wrapper that drops a character it cannot read, planSession), layout
│                                   (layoutSheet), marking (applyMarking), constants (kinds,
│                                   flags), queries, picker/preview/marking components;
│                                   *.test.ts beside
│       ├── bank/              exists  數學: the Question Bank (題庫). schema (questions, tags,
│       │                           question_tags, votes), queries, writer and server actions (an
│       │                           admin creates and removes questions; anyone votes), components
│       │                           (list, filter chips, votes, the admin table)
│       ├── book/              exists  數學: the Study Book (學習本). schema (books, book_items),
│       │                           queries, writers, actions, the batch-print bar and the
│       │                           manual-entry dialog
│       ├── practice/          exists  數學: attempts, Traffic Lights, Mastery and the AI Variants.
│       │                           schema (attempts, question_mastery, question_variants), mastery
│       │                           (the state machine, pure), generation (the AI seam), queries,
│       │                           writers, actions; *.test.ts beside
│       ├── print/             exists  數學: Print Sessions (列印練習; tables print_sessions,
│       │                           print_session_items). schema, queries, writers, actions, the
│       │                           sheet and grading components
│       ├── goals/             exists  數學: Exam Goals and the Recommendation Snapshot. schema
│       │                           (exam_goals, recommendations, reco_events), queries, writers,
│       │                           reco and the AI rerank with its rule fallback; *.test.ts beside
│       ├── settings/          exists  數學: user_settings (grade, Mastery threshold). schema,
│       │                           queries, writers, components
│       ├── agent/             exists  數學: the AI agent — chat messages (schema), the chat pane
│       │                           and dock, Question Extraction (upload, extraction, confirm)
│       │                           and its server actions; *.test.ts beside
│       └── transitions/       exists  數學: the Learning Transition engine — the seam every 數學
│                                   writer goes through after a change (engine, types, and the
│                                   memory adapter its tests run on); *.test.ts beside
├── docs/                     exists  All planning. Also BMad's output folder (core.output_folder)
│   ├── project-structure.md  exists  This map
│   ├── agents/               exists  Per-repo config the engineering skills read
│   │   ├── issue-tracker.md          Owns: where issues live, how they are published and fetched
│   │   ├── triage-labels.md          Owns: the label strings for the five triage roles
│   │   └── domain.md                 Owns: where the glossary and ADRs live, and reading rules
│   ├── brief-exam-champion/  exists  Brief run for Exam Champion, at the docs/ root because no
│   │                                  initiative is active. brief-exam-champion.md is the document,
│   │                                  its .html the view, review-rubric.md the review;
│   │                                  .memlog.md and .template.md are its run state
│   ├── prd-exam-champion/    exists  PRD run for the first stage of Exam Champion, placed the same
│   │                                  way. prd-exam-champion.md is the document; .memlog.md and
│   │                                  .template.md are its run state
│   ├── prd-exam-champion-stage-2/  exists  PRD run for the second stage (the recall kind of Sheet
│   │                                  and users), placed the same way. prd-exam-champion-stage-2.md
│   │                                  is the document (status final; the coach's defaults tagged in
│   │                                  the body until the owner's read); .memlog.md, .template.md and
│   │                                  review-rubric.md are its run state
│   ├── math-champion/        exists  The planning documents of Math Champion, archived as written
│   │                                  when its code was merged in (phase 6): README.md (what is
│   │                                  here and what changed), product/ (its PRD and initiative),
│   │                                  architecture/ (its spine, AD-1…AD-12), reviews/,
│   │                                  deployment.md (the Google, R2 and AI credentials guide)
│   ├── GLOSSARY.md           exists  Term authority; the 語文 terms since 2026-11-27, Math
│   │                                  Champion's since 2026-11-30 (section 數學)
│   ├── adr/                  lazy    Decision records, 0001-<slug>.md (/domain-modeling)
│   ├── initiative-exam-champion-stage-1/  exists  BMad ticket tree for stage 1 (closed: its three
│   │                                  epics built and merged 2026-11-27): the initiative file
│   │                                  (requirements R1-R7 lifted from the PRD), its .memlog.md,
│   │                                  and tickets/: tickets.toml (three epics in build order)
│   │                                  and epic-*/ folders, each with its epic file (refined),
│   │                                  .memlog.md, and its ux-<slug>/ run (shengzi-list,
│   │                                  sheet-print, marking-loop; DESIGN + EXPERIENCE, final)
│   ├── initiative-exam-champion-stage-2/  exists  BMad ticket tree for stage 2 (the active
│   │                                  initiative 2026-11-27 to 2026-12-01): the initiative file
│   │                                  (R1-R8 lifted from the stage-2 PRD), its .memlog.md, and
│   │                                  tickets/: tickets.toml (two epics in build order) and
│   │                                  epic-recall-sheet/, epic-users/, each with its epic file
│   │                                  (refined; the coach's defaults in Notes), .memlog.md, and
│   │                                  its ux-<slug>/ run (recall-sheet, users; DESIGN +
│   │                                  EXPERIENCE, final)
│   └── initiative-exam-champion-stage-3/  exists  BMad ticket tree for stage 3, the shell of the
│                                       merged app, active per _bmad/custom/config.user.toml
│                                       since 2026-12-01: the initiative file (R1-R11 lifted
│                                       from the UX run, which led the stage; no PRD), its
│                                       .memlog.md, and tickets/: tickets.toml (one epic) and
│                                       epic-app-shell/ with its epic file (refined),
│                                       .memlog.md, and its ux-<slug>/ run (ux-app-shell: DESIGN,
│                                       the one token set of the app and the shell's components;
│                                       EXPERIENCE, how 語文 and 數學 are entered, told apart
│                                       and left; ux-app-shell.md, what the shell must do, the
│                                       decisions taken, the fix list; mockups/, four HTML
│                                       mocks; .memlog.md; .working/ and imports/ empty)
├── .scratch/                 exists  Local specs, epics, issues. The issue tracker:
│   │                                 committed, never ignored; mapping to BMad epics
│   │                                 recorded in docs/agents/issue-tracker.md
│   ├── phase-1-shengzi-list/ done    Phase 1 (stage 1, epic 1, The List): spec, epic, issues 01…07
│   ├── phase-2-sheet-print/ done    Phase 2 (stage 1, epic 2, the copy Sheet): spec, epic, issues 01…05
│   ├── phase-3-marking-loop/ done   Phase 3 (stage 1, epic 3, marking): spec, epic, issues 01…03
│   ├── phase-4-recall-sheet/ done    Phase 4 (stage 2, epic 1, the recall Sheet): spec, epic.md (5
│   │                                 slices: tracer, kind-picker, hint-edit, prompt-flags, sweep),
│   │   └── epic-1-recall-sheet/      issues/01…05-*.md, all done and merged 2026-11-27
│   ├── phase-5-users/        done    Phase 5 (stage 2, epic 2, sign-in and ownership): spec, epic.md (6
│   │                                 slices: auth-tracer, login-page, guard-and-corner, ownership,
│   │   └── epic-1-users/             legacy-claim, sweep), issues/01…06-*.md, all done and merged
│   │                                 2026-11-28; each phase folder
│   │                                 holds epic-<M>-<slug>/ with spec.md, epic.md and issues/
│   ├── phase-6-merge-math-champion/  done  Phase 6 (no BMad epic: repo engineering, 2026-11-30):
│   │                                 epic-1-merge-math-champion/ with spec.md, epic.md (7 slices)
│   │                                 and issues/01…07-*.md
│   ├── phase-7-app-shell/      done    Phase 7 (stage 3, epic 1, the shell; built 2026-12-01):
│   │                                 epic-1-app-shell/ with spec.md, epic.md (8 slices: shell-
│   │                                 tracer, chinese-screens, math-screens, one-name-and-palette,
│   │                                 plain-words, not-found-and-error, docs-and-spines, sweep)
│   │                                 and issues/01…08-*.md
│   ├── bug-login-blocking-route/  done  The standalone bug outside every Epic, fixed 2026-12-01 (found in
│   │                                 phase 7's sweep; there since phase 5): the production build failed on
│   │                                 /login, which read searchParams without being a blocking route
│   │                                 (fix/login-blocking-route; one line) (bug.md)
│   ├── bug-marking-after-text-edit/  done  The standalone bug outside every Epic, fixed 2026-11-29
│   │                                 (fix/marking-after-text-edit; migration 0006): marking missed a
│   │                                 生字詞 whose text was edited after it was printed (bug.md)
├── .agents/skills/           exists  67 project skills, canonical copies (28 BMad, 39 Matt Pocock)
├── .claude/skills/           exists  67 relative symlinks into .agents/skills/ (Claude Code)
├── skills-lock.json          exists  Pins each project skill to its source, commit, and hash
├── tsconfig.json             exists  TS strict; "@/*" → src/*
├── vitest.config.ts          exists  Node environment; include src/**/*.test.ts
└── _bmad/                    exists  BMad runtime. Tooling, not docs
    ├── config.toml                   Committed. [core] output_folder → {project-root}/docs
    ├── scripts/, core-tools/, method/ Committed. Scripts the BMad skills call, run with uv run
    ├── custom/.gitignore             Committed. Ignores *.user.toml
    ├── custom/config.user.toml       Ignored. Created 2026-11-25: [core] active_initiative
    └── render/                       Ignored (own .gitignore). Machine-specific skill snapshots
```

With no initiative active, BMad writes its `<type>-<slug>/` folders straight
into `docs/`. Some of its skills also use folders at the `docs/` root when
they run: `raw/`, `notes/`, `backlog/`, `party-mode/`.

Not present: `.github/` (math-champion had a CI workflow; it did not come
over with phase 6, since this repo has no remote and the workflow ran a gate
chain this repo does not have), and any load-bearing ignored directory such
as `.local/`. Add each one here, with its owns and rules line, in the commit
that creates it.

Ignored but load-bearing: `.env` and `.env.*` (only `.env.example` is kept),
`_bmad/render/`, and `_bmad/custom/*.user.toml`.
