# Project Structure

> **Drift rule:** update this map in the same commit that adds or moves a directory.

Legend: **exists** = on disk (2026-12-07) · **lazy** = created the first time
it is needed, by the tool named. Single repo, single context; no monorepo
split.

```text
exam-champion/
├── AGENTS.md                 exists  Hard constraints and commands. The rulebook agents load
├── CONTRIBUTING.md           exists  Reading order, env setup, workflow, gotchas
├── .github/workflows/        exists  GitHub Actions CI (2026-12-23): checks (test, typecheck,
│                                     lint) on every push and PR; migrate on main pushes, applying
│                                     src/db/migrations to the production database through the
│                                     DATABASE_URL repo secret — the string the owner keeps in
│                                     GitHub, not Vercel (fix-actions-migrations)
├── README.md                 exists  What it is and does, screenshots, the local-development quick start, pointers
├── .gitignore                exists  macOS junk, editor folders, __pycache__/, node_modules, .next, .env*;
│                                     keeps .env.example
├── .env.example              exists  Env template: DATABASE_URL, BETTER_AUTH_SECRET and the optional
│                                     BETTER_AUTH_URL, Google, R2 and AI keys (AGENTS.md §State truth)
├── drizzle.config.ts         exists  drizzle-kit: schema src/db/schema.ts → src/db/migrations
├── eslint.config.mjs         exists  eslint with eslint-config-next
├── next.config.ts            exists  Next.js config; /fonts/* is served immutable since phase 16
│                                     (a built font set never changes in place); else the scaffold default
├── package.json              exists  pnpm (pinned by packageManager); scripts: dev, build, lint,
│                                     typecheck, test, db:generate, db:migrate, seed:dev, seed:sheet,
│                                     seed:auth, seed:demo, claim:legacy. The ai, aws-sdk, katex,
│                                     mermaid and remark/rehype dependencies are the 數學 features';
│                                     opencc-js (phase 14) converts Simplified to Traditional
├── public/                   exists  Next.js static assets: the scaffold defaults, and fonts/ (phase 16):
│                                     free-hk-kai-v1.02/ — 自由香港楷書 (Free HK Kai) as 304 WOFF2
│                                     slices, font.css (one @font-face per slice, with its
│                                     unicode-range), LICENSE.txt and NOTICE.txt; built by
│                                     scripts/build-free-hk-kai.py, never edited by hand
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
│                                     named, to merge by hand); migrate-on-deploy.ts (2026-12-23:
│                                     applies src/db/migrations on a Vercel build, before next
│                                     build — the vercel-build script runs it; idempotent);
│                                     build-free-hk-kai.py (phase 16: builds public/fonts from the
│                                     official Free HK Kai TTF; run with uv run; re-opens and checks
│                                     every slice, reproducible, writes nothing on a re-run)
├── src/                      exists  The app (Phases 1-16). Layout mirrors math-champion
│   ├── proxy.ts              exists  Next 16's middleware: a cookie-less visit to /list, /lookup,
│   │                             /print, /marking, /math or /admin goes to /login?callbackURL=…;
│   │                             server actions pass through
│   ├── app/                  exists  Route shells: layout (lang zh-Hant; the title template
│   │   │                             `<name> | Exam Champion`), page (redirect), not-found.tsx and
│   │   │                             error.tsx (the root pages, in Traditional Chinese; phase 7),
│   │   │                             list/ (the 字庫 screen, loading skeleton), lookup/ (查字, the
│   │   │                             character lookup since phase 13: one input, 查詢, the switch
│   │   │                             自動加入字庫, the results as large bold 田字格), print/ (picker)
│   │   │                             and print/[id] (the preview: a stack of A4 pages, each drawing
│   │   │                             its own 14mm margin since phase 12 — copy blocks two to a row,
│   │   │                             recall blocks packed side by side), marking/ (the list of
│   │   │                             session cards and the view), login/ (the sign-in and sign-up card, Google when
│   │   │                             configured), api/auth/[...all]/route.ts (the auth library's
│   │   │                             one HTTP entry; not a page), api/agent/chat/route.ts and
│   │   │                             api/uploads/presign/route.ts (the 數學 agent's chat and its
│   │   │                             image uploads), math/ (the 數學 screens since phase 6:
│   │   │                             layout (children only) and (user)/ with page (the home: the
│   │   │                             列印練習 card since phase 11, Exam Goal, countdown,
│   │   │                             recommendations), bank/ (題庫), book/ (學習本, with the agent
│   │   │                             dock; its detail pane prints first since phase 11),
│   │   │                             practice/[questionId] (a Mother
│   │   │                             Question and its Variants), print/ (Print Session list) and
│   │   │                             print/[sessionId] (the printed 訂正單 and the grading),
│   │   │                             settings/ (grade, 一鍵選字數量, Mastery threshold), dev/md (a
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
│   │                                 practice sheet's print CSS; .kai-char, the model character,
│   │                                 names 自由香港楷書 first since phase 16; landing.css is the
│   │                                 landing page's own dark skin, namespaced lp-*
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
│   │                                 數學 tables, 0009 每字寫幾遍 on Sheets, 0010 the review behind 已會 —
│   │                                 four columns on 生字詞, with its one-time backfill, 0011 一鍵選字數量
│   │                                 on user_settings, 0012 自動加入字庫 on it)
│   ├── env.ts                exists  The single zod-validated env entry: every key of AGENTS.md
│                                   §State truth
│   ├── components/           exists  ui/ (phase 9: the shadcn subset ported from synapse —
│   │                             button, card, dialog, select… on the radix primitives) and the
│   │                             數學 renderers, from math-champion: question-markdown.tsx
│   │                             (Markdown with GFM, math and KaTeX) and mermaid-diagram.tsx;
│   │                             model-font.tsx (phase 16: the model character's font — its
│   │                             family, the stylesheet link React hoists, the CC BY 4.0 credit),
│   │                             with model-font.test.ts, which reads public/fonts/
│   ├── lib/                  exists  utils.ts (phase 9: cn), the 數學 seams, from math-champion:
│   │                             ai/ (the BigModel GLM provider; refuses without AI_API_KEY)
│   │                             and storage/ (Cloudflare R2; refuses without the R2 keys)
│   └── features/
│       ├── list/             exists  The 字庫 domain: schema (pg enums, the text unique per
│       │                           user, the hint, and since phase 11 the four review columns: known_at,
│       │                           review_level, next_review_at, pinyin), queries (by user; the words due for
│       │                           review; since phase 12 the picker's two reads keep the List's order),
│       │                           review), actions (server actions, the only write path to a 生字詞 and its
│       │                           hint outside the Sheet preview; 標回未會), writers (insertShengziRows,
│       │                           since phase 13: rows straight in, for 查字's checked characters),
│       │                           entries (pure seam: 生字詞 + hint
│       │                           validation; since phase 14 every text and hint goes through
│       │                           toTraditional first), traditional (phase 14: toTraditional, the
│       │                           Simplified-to-Traditional converter on OpenCC, server side only;
│       │                           its test also walks the client components' imports), tokens
│       │                           (parseTokens, the paste split, read on the client since phase 14),
│       │                           review (pure seam, phase 11: the schedule behind 已會 and what a
│       │                           word shows as), my-grade (我的年級 → the 生字詞 grade, phase 8), view
│       │                           (groupByGrade), filters, constants (年級, states, display states, hint cap),
│       │                           components (dialogs, the row buttons); *.test.ts beside
│       ├── lookup/            exists  查字, the character lookup (phase 13): lookup (pure seam: which characters
│       │                           a lookup takes, in the order typed, what it skips, which are new to
│       │                           a List, the typed text Traditional first since phase 14; tested),
│       │                           actions (lookupChars, addLookedUp, setLookupAutoAdd —
│       │                           each the signed-in user's own; files in only through the list's
│       │                           insertShengziRows), constants (the cap, the messages), components
│       │                           (the input, 查詢, the switch, the 田字格 results); *.test.ts beside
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
│       ├── sheet/            exists  The Sheet domain (phases 2-4, 11 and 12; tables `sheets` and
│                                   `sheet_items` since phase 6): schema (a Sheet with its kind and 每字寫幾遍,
│                                   items with a pinyin snapshot and their 生字詞's id, status enum), actions (create
│                                   session, update item pinyin — saved to the 生字詞 too since phase 11 —, update
│                                   a 生字詞's hint — returned as stored, Traditional since phase 14 —,
│                                   completeMarking per RULE-3 and RULE-7, since phase 12 the 一鍵選字
│                                   count and deleteSheet), queries (listSessions names a Sheet's words), hint
│                                   (printedHint, needsHint, isFullyHidden, isNotAReading; pure seams), pinyin
│                                   (pinyin-pro wrapper that drops a character it cannot read; planSession, which
│                                   kind of Sheet may take a word), layout (two ways since phase 12: layoutRecall
│                                   packs a 默寫 page by width and height, layoutSheet + copyPerPage count a 抄寫
│                                   page), marking (markingTargets, nextReviewState), constants (kinds, flags, the
│                                   paper's geometry), picker-model (the picker's order and what 一鍵選字 ticks;
│                                   pure), the picker (with its 待複習 group and its 一鍵選字 button), preview
│                                   components, the marking view (tiles several to a row), session-card (a card
│                                   of /marking: its links and 刪除), paper.test.ts (the CSS says the constants'
│                                   numbers); *.test.ts beside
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
│       │                           print_session_items). schema, queries, writers, actions, pick (pure seam,
│       │                           phase 11: pickForPrint, the 100 cap and the lead default; tested), the
│       │                           home's lead card, the sheet and grading components
│       ├── goals/             exists  數學: Exam Goals and the Recommendation Snapshot. schema
│       │                           (exam_goals, recommendations, reco_events), queries, writers,
│       │                           reco and the AI rerank with its rule fallback; *.test.ts beside
│       ├── settings/          exists  user_settings: 數學's grade, Mastery threshold and lights window, since
│       │                           phase 12 語文's 一鍵選字數量 and since phase 13 語文's 自動加入字庫
│       │                           (each a writer of its own, no transition).
│       │                           schema, queries, writers, components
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
│   ├── assets/                exists  The README's screenshots (2026-12-22): eight JPEGs of the
│   │                                  語文 and 數學 screens, taken on the local database with a
│   │                                  throwaway account
│   ├── GLOSSARY.md           exists  Term authority; the 語文 terms since 2026-11-27, Math
│   │                                  Champion's since 2026-11-30 (section 數學), the shell's since 2026-12-01,
│   │                                  the review's since 2026-12-06 (phase 11), 一鍵選字's that day too (phase 12),
│   │                                  查字's and 自動加入字庫's since 2026-12-22 (phase 13),
│   │                                  自由香港楷書's since 2026-12-23 (phase 16)
│   ├── adr/                  exists  Decision records, 0001-<slug>.md. 0001-math-leads-on-paper.md
│   │                                  (AD-1, the owner's 2026-12-05: 數學's main route is paper; written in phase 11)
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
│   ├── phase-8-vocab-grade-sheet-grid/  done  Phase 8 (2026-12-03): epic-1-grade-and-sheet/ with
│   │                                 spec.md (the owner's five requests, verbatim), epic.md and issues/01-my-grade,
│   │                                 02-sheet-grid, 03-repetitions, 04-verify
│   ├── phase-9-synapse-shell/  done    Phase 9 (2026-12-03): epic-1-synapse-shell/ with
│   │                                 spec.md, epic.md and issues/01-design-system, 02-app-shell, 03-login,
│   │                                 04-landing, 05-verify
│   ├── phase-10-list-my-grade-only/ done Phase 10 (2026-12-03): epic-1-my-grade-only/ with
│   │                                 spec.md, epic.md and issues/01-list-follows-my-grade, 02-verify
│   ├── phase-11-paper-first-review/  done    Phase 11 (2026-12-06; no BMad epic: the gap
│   │                                 review of 2026-12-05 and the owner's two answers): epic-1-math-paper-first (issues
│   │                                 01…02), epic-2-chinese-review (issues 03…06), epic-3-records (issues 07…08),
│   │                                 each with spec.md, epic.md and issues/
│   ├── bug-sidebar-subject-switch/  done  The standalone bug outside every Epic, fixed 2026-12-03
│   │                                 (found by the owner after phase 9: the sidebar hid 數學 from every 語文
│   │                                 screen) (bug.md)
│   ├── phase-12-sheet-pick-marking/  done    Phase 12 (2026-12-06; the owner's list on the Sheet and on
│   │                                 批改, no PRD and no BMad epic): epic-1-sheet (issues 01 the packed
│   │                                 默寫 page, 02 the page's own margin, 03 一鍵選字), epic-2-marking
│   │                                 (issues 01 the tiles, 02 刪除, 03 the way back to the Sheet, 04 the
│   │                                 records), each with spec.md, epic.md and issues/
│   ├── phase-13-lookup/       done    Phase 13 (2026-12-22; the owner's request of that day in one
│   │                                 message, no PRD before it and no BMad epic): epic-1-lookup with
│   │                                 spec.md, epic.md and issues/01-auto-add-setting, 02-lookup-seam,
│   │                                 03-screen, 04-records-and-verify
│   ├── phase-14-traditional-only/  done  Phase 14 (2026-12-22; the owner's request of that day in one
│   │                                 message, no PRD before it and no BMad epic): epic-1-traditional-only
│   │                                 with spec.md, epic.md and issues/01-converter, 02-write-paths,
│   │                                 03-walk-and-records, 04-preview-hint-as-stored
│   ├── phase-15-grid-notebook/  done  Phase 15 (2026-12-22; the owner's request of that day in one
│   │                                 message, no PRD before it and no BMad epic): epic-1-grid-notebook
│   │                                 with spec.md, epic.md and issues/01-notebook-layout,
│   │                                 02-notebook-paper, 03-records-verification
│   ├── phase-16-free-hk-kai/   done    Phase 16 (2026-12-23; the owner's request of that day in one
│   │                                 message, no PRD before it and no BMad epic): epic-1-free-hk-kai
│   │                                 with spec.md, epic.md and issues/01-font-slices,
│   │                                 02-model-character-font, 03-records-verification
│   ├── fix-migrate-on-deploy/  done    The standalone fix outside every Epic, 2026-12-23: the
│   │                                 migrations run on the Vercel build before next build
│   │                                 (fix/migrate-on-deploy; scripts/migrate-on-deploy.ts) (spec.md)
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

`.github/` was not present until 2026-12-23 (math-champion had a CI
workflow; it did not come over with phase 6 — the repo had no remote then;
its `origin` exists since 2026-12-04 — and the workflow ran a gate chain
this repo does not have; the CI of that day is the line above). Not present:
any load-bearing ignored directory such as `.local/`. Add each one here, with
its owns and rules line, in the commit that creates it.

Ignored but load-bearing: `.env` and `.env.*` (only `.env.example` is kept),
`_bmad/render/`, and `_bmad/custom/*.user.toml`. Two more since 2026-12-04:
`.vercel/` (the Vercel project link, made by `vercel link` in the main
checkout — a worktree has none, so deploy from the main checkout or link
again) and `.zcode/` (the ZCode CLI's local state; not repo content).
