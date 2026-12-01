---
type: initiative
title: "Exam Champion stage 3 — one shell for 語文 and 數學"
sources: ["docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/ux-app-shell.md"]
companions: ["docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/DESIGN.md", "docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/EXPERIENCE.md", "docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/mockups/key-list.html", "docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/mockups/key-math-home.html", "docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/mockups/key-math-book.html", "docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/mockups/key-phone.html"]
after: []
status: in-progress
risk: medium
---

# Exam Champion stage 3 — one shell for 語文 and 數學

## Description

When done, every signed-in screen of the merged app wears one shell: a
header bar with the screen's name, a subject switch (語文, 數學) and the
user corner, over a subject nav row that names the screens of the subject on
screen. A parent or a student gets from any screen to the other subject in
one tap, to every screen of the subject on screen in one tap, and to 登出 in
one tap. The app is Exam Champion in every tab title and on paper, the
colors are one palette, and a page that is missing or fails answers in
Traditional Chinese.

Built from the UX run beside epic-app-shell (`ux-app-shell/`), which led this
stage: its eleven lines "What the shell must do" (S1 to S11) are the
Requirements below. Its design calls were the coach's defaults of 2026-12-01;
the owner said "开始" on the report that listed them, which the coach read as
the go-ahead (Notes).

## Outcome

A family using 語文 and 數學 under one sign-in moves between the two subjects
and around either without the address bar or the browser's back button, and
nothing on screen names the app's insides or its earlier name.

## Requirements

1. **R1 (S1):** One way in: `/` goes to 字庫, and sign-in lands on the page
   asked for when it is a path inside the app, else 字庫; there is no door
   page.
2. **R2 (S2):** The other subject is one tap from every signed-in screen.
3. **R3 (S3):** Every signed-in screen shows who is signed in and a 登出.
4. **R4 (S4):** Every screen of a subject is one tap from every screen of
   that subject, and none of them depends on an empty state or the
   browser's back button to be reached.
5. **R5 (S5):** The app is Exam Champion in every tab title and on paper; a
   subject is 語文 or 數學; no screen says Math Champion.
6. **R6 (S6):** One palette: one accent, one amber, one scrim; status text
   in the token pairs of the design; the outcomes of 數學 in their own
   tokens.
7. **R7 (S7):** Two content widths: 896px for one-column screens, 1280px
   for the multi-column ones.
8. **R8 (S8):** The shell keeps out of the way: it is not printed, and
   under 768px it is two rows.
9. **R9 (S9):** Nothing on screen names a requirement or the
   implementation, claims automatic marking, or stands in for a feature not
   built.
10. **R10 (S10):** 題庫管理後台 is invisible to every student and one tap
    for an admin.
11. **R11 (S11):** A page that is not the user's, or a render that fails, is
    answered in Traditional Chinese.

## Constraints

- All text is Traditional Chinese, the shell and the not-found and error
  pages included (stage-1 PRD, RULE-2).
- Routes are unchanged: 語文 at the root (`/list`, `/print`, `/marking`),
  數學 under `/math`, `/admin` where it is (design, EXPERIENCE.md,
  Foundation).
- The tab title of the 語文 Sheet preview stays the ASCII `Exam Champion`: a
  browser may print the tab title, and a Chinese word there could be a
  character the Sheet asks the child to write (stage-2 PRD, RULE-4).
- 語文 keeps its voice and its feedback (no toasts); 數學 keeps its own
  (design, EXPERIENCE.md, Voice and Tone; 數學 PRD, A3 and A8).
- 題庫管理後台 is not listed on the student side (數學 PRD, FR-37).
- The shell changes no screen's behavior: the inside of each screen belongs
  to its own spine (design, EXPERIENCE.md, Foundation).
- No UI library: hand-rolled Tailwind utility classes per the design
  (ux-shengzi-list, Foundation).
- Colors stay written as the repo writes them today; no Tailwind theme
  tokens are introduced (Decision, 2026-12-01).

## Done when

Each check names the deployed site. Until the site is deployed it is run on
the local build, and run again once it is, as in stage 2 (Notes).

- `/` goes to the 字庫 and signing in lands on the page asked for, with no
  door page; from any screen one tap opens the other subject's first screen,
  and the bar shows who is signed in and 登出 (R1, R2, R3).
- Every screen of the subject on screen is one tap from every screen; on
  數學, 題庫 and the 列印練習 list are each one tap with a Study Book that is
  not empty (R4).
- Every tab title reads `<screen> | Exam Champion`, the 語文 Sheet preview's
  excepted; the printed 訂正單's header reads Exam Champion; no file under
  `src` contains `#2563eb` or `Math Champion` (R5, R6).
- 學習本 and 題庫管理後台 are 1280px wide and every other screen 896px;
  under 768px the bar is two rows; printed, the 語文 Sheet and the 數學
  訂正單 carry none of the shell (R7, R8).
- No string on a 數學 screen names a requirement, a transaction or an
  automatic marking, and no control stands in for a feature not built; a
  user who is not an admin sees 無權限 at `/admin` with nothing on the
  student side linking to it, and an admin (the `role` column; `pnpm
  seed:demo` seeds one) finds 題庫管理後台 in the user corner (R9, R10).
- An address that does not exist, a 數學 detail page whose id is not the
  user's, and a forced render failure answer in Traditional Chinese; a copy
  Sheet prints and marks as before this stage (R11; stage-2 PRD, Change
  boundary).

## Boundaries

- No door page: `/` keeps redirecting to `/list` (design, EXPERIENCE.md,
  Information Architecture).
- Out: the inside of the 數學 screens beyond their headers, content widths,
  tab titles and headings and the colors, strings and scrim the design names
  (the Traffic Lights' text alternative and contrast, the recommendation
  card, the goal hero, the agent pane, the admin tables). That stays as
  built until a 數學 spine writes it.
- Out: Tailwind theme tokens for the colors.
- Out: the developer page `/math/dev/md`; it wears no shell and stays as it
  is until the owner decides (Notes), the one signed-in screen R2 and R3 do
  not reach.
- Out: the production deployment; no epic of this stage owns it (Notes).
- Out: routes, and anything below the shell in 語文 — entering, grouping,
  filtering, picking, printing and marking stay as stage 1 and stage 2
  built them.
- Touch point: the shared header and the user corner (`src/app/_components/`),
  built by phase 5 — become the page shell every signed-in screen renders;
  owner: epic-app-shell.
- Touch point: the 數學 screens and 題庫管理後台 — their hand-rolled headers
  go, and the design's fix list names the widths, tab titles, headings,
  colors, strings and scrim that change on them; everything below that stays
  as phase 6 merged it; owner: epic-app-shell.
- Touch point: the five earlier spine pairs (ux-shengzi-list,
  ux-sheet-print, ux-marking-loop, ux-recall-sheet, ux-users) — their
  `page-shell` component and their header "reached from" lines are
  superseded, and each gets one line pointing at ux-app-shell; owner:
  epic-app-shell.
- Must not change: the sign-in page and its card (ux-users), the server
  actions, the database schema, the proxy's protected prefixes.
- Superseded on the way: the phase-6 coach default that leaves "Math
  Champion" in two 數學 screens (AGENTS.md §What this is) is reversed by R5,
  and AGENTS.md says so in the same change.
- Tracer path: sign in where you meant to be, switch to the other subject,
  move around it by the row, sign out.

## References

- ux — docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/ux-app-shell.md,
  What the shell must do (S1 to S11); Beyond the shell: the fix list
- design — docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/DESIGN.md
- experience — docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/EXPERIENCE.md
- design (the mocks) — docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/mockups/,
  four HTML mocks the spines link where each applies
- design (stage 1 and 2, the five earlier spine pairs) —
  docs/initiative-exam-champion-stage-1/tickets/epic-shengzi-list/ux-shengzi-list/,
  docs/initiative-exam-champion-stage-1/tickets/epic-sheet-print/ux-sheet-print/,
  docs/initiative-exam-champion-stage-1/tickets/epic-marking-loop/ux-marking-loop/,
  docs/initiative-exam-champion-stage-2/tickets/epic-recall-sheet/ux-recall-sheet/,
  docs/initiative-exam-champion-stage-2/tickets/epic-users/ux-users/
  (DESIGN.md and EXPERIENCE.md in each; what ux-app-shell supersedes in them:
  experience, EXPERIENCE.md, Foundation)
- prd (stage 1) — docs/prd-exam-champion/prd-exam-champion.md, Rules
  (RULE-1 to RULE-3)
- prd (stage 2) — docs/prd-exam-champion-stage-2/prd-exam-champion-stage-2.md,
  Rules (RULE-4 to RULE-6); Change boundary
- prd (數學) — docs/math-champion/product/prd-math-champion/prd-math-champion.md,
  FR-37; A3; A8; NFR-1
- glossary — docs/GLOSSARY.md

## Notes

- Decision: 2026-12-01, the owner, verbatim "开始". It answered the UX run's
  report, which had listed twelve coach defaults as a veto list and ended
  "你说开始我就在 worktree 里按这个顺序做；三件事没说的话，我按上面的建议走";
  the run itself had opened on the owner's "以现在这个项目的结构帮我优化一下".
  The coach reads "开始" as the go-ahead on all twelve and on the two
  recommendations made beside them (no Tailwind theme tokens; one BMad epic
  in this initiative, built as Phase 7 in a worktree). The defaults stay the
  coach's calls; a veto by number goes through an Update run on the pair.
- Assumption: the twelve defaults (landing, switch, nav rows and the word
  首頁, names, 設定 as a 數學 screen, the admin way in, two voices, palette,
  widths, phone rows, not-found and error pages, placement of the run) and
  the two recommendations are the coach's of 2026-12-01, taken as the basis
  of the build by the reading above. Two of them take up what phase 6 had
  left for the owner: the two "Math Champion" strings and where sign-in
  lands.
- Decision: 2026-12-01, the UX run leads this stage: no PRD was written for
  it. Its run file is the source of the Requirements above and its spines
  the adopted design; it moved from the `docs/` root into the epic's folder
  when the epic was created.
- Decision: 2026-12-01, the five earlier spine pairs get their one line in
  Phase 7, on the reading of "开始" above, not before the build.
- Decision: 2026-12-01, no platform-baseline epic: stages 1 and 2 built the
  scaffold and phase 6 the merge.
- Decision: 2026-12-01, no architecture spine run: the owner declined it on
  2026-11-26, and the shell has no decision that several epics would share.
- Decision: 2026-12-01, autonomous run: the only words from the owner on
  this stage are the two quoted above.
- Open question: the developer page `/math/dev/md` — remove it from the
  route tree, or keep it out of production; the owner; nothing waits on it,
  and this stage leaves it as it is.
- Open question: a spine for the inside of the 數學 screens; the owner; the
  next UX run if wanted.
- Open question: the production deployment — the owner's Neon project and
  the Vercel deployment, as in stages 1 and 2. It blocks the acceptance of
  this stage, not its build.
