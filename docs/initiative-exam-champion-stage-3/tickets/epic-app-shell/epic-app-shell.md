---
type: epic
title: "One shell for 語文 and 數學"
parent: initiative-exam-champion-stage-3
covers: ["R1", "R2", "R3", "R4", "R5", "R6", "R7", "R8", "R9", "R10", "R11"]
sources: []
companions: ["docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/DESIGN.md", "docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/EXPERIENCE.md", "docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/mockups/key-list.html", "docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/mockups/key-math-home.html", "docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/mockups/key-math-book.html", "docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/mockups/key-phone.html"]
after: []
status: in-progress
refined: true
risk: medium
---

# One shell for 語文 and 數學

## Description

The page shell every signed-in screen renders — the header bar (the screen's
name, the screen's own actions, the subject switch, the user corner) over the
subject nav — in place of the three header patterns the merge left. With it
come the colors and the strings it changes on the 數學 screens, the tab
title of every screen, and the not-found and error pages. The design is the
UX run beside this file (`ux-app-shell/`): `DESIGN.md` for how it looks,
`EXPERIENCE.md` for how it works.

## Outcome

A family using 語文 and 數學 under one sign-in moves between the two subjects
and around either without the address bar or the browser's back button, and
nothing on screen names the app's insides or its earlier name.

## Requirements

1. **R1 (parent R1):** One way in: `/` goes to 字庫, and sign-in lands on
   the page asked for when it is a path inside the app, else 字庫; there is
   no door page.
2. **R2 (parent R2):** The other subject is one tap from every signed-in
   screen.
3. **R3 (parent R3):** Every signed-in screen shows who is signed in and a
   登出.
4. **R4 (parent R4):** Every screen of a subject is one tap from every
   screen of that subject, and none of them depends on an empty state or the
   browser's back button to be reached.
5. **R5 (parent R5):** The app is Exam Champion in every tab title and on
   paper; a subject is 語文 or 數學; no screen says Math Champion.
6. **R6 (parent R6):** One palette: one accent, one amber, one scrim; status
   text in the token pairs of the design; the outcomes of 數學 in their own
   tokens.
7. **R7 (parent R7):** Two content widths: 896px for one-column screens,
   1280px for the multi-column ones.
8. **R8 (parent R8):** The shell keeps out of the way: it is not printed,
   and under 768px it is two rows.
9. **R9 (parent R9):** Nothing on screen names a requirement or the
   implementation, claims automatic marking, or stands in for a feature not
   built.
10. **R10 (parent R10):** 題庫管理後台 is invisible to every student and
    one tap for an admin.
11. **R11 (parent R11):** A page that is not the user's, or a render that
    fails, is answered in Traditional Chinese.

## Constraints

The parent's that bind this epic, with where the design settles each:

- All text is Traditional Chinese (stage-1 PRD, RULE-2).
- Routes are unchanged; `/` keeps redirecting to `/list` (design,
  EXPERIENCE.md, Foundation and Information Architecture).
- The tab title of the 語文 Sheet preview stays the ASCII `Exam Champion`
  (stage-2 PRD, RULE-4; design, EXPERIENCE.md, Component Patterns, Tab
  title).
- 語文 keeps its voice and its feedback; 數學 keeps its own (design,
  EXPERIENCE.md, Voice and Tone).
- 題庫管理後台 is not listed on the student side (數學 PRD, FR-37).
- The shell changes no screen's behavior; colors stay written as the repo
  writes them, with no Tailwind theme tokens.

## Done when

Each check names the deployed site; until it is deployed, the local build.

- `/` goes to the 字庫 and a parent signed out on a bookmark under `/math`
  signs in and lands back on that screen; from any screen one tap switches
  subject, and the corner shows the name and 登出 on both subjects (R1, R2,
  R3).
- From every screen, every screen of the subject on screen is one tap: on
  數學, 題庫 and the 列印練習 list with a Study Book that is not empty (R4).
- Every tab title reads `<screen> | Exam Champion`, the 語文 Sheet preview's
  excepted; the printed 訂正單's header reads Exam Champion; no file under
  `src` contains `#2563eb` or `Math Champion` (R5, R6).
- 學習本 and 題庫管理後台 are 1280px wide and every other screen 896px;
  under 768px the bar is two rows; printed, the 語文 Sheet and the 數學
  訂正單 carry none of the shell (R7, R8).
- No string on a 數學 screen names a requirement, a transaction or an
  automatic marking (the goal's empty state, 設定's introduction and its
  判分方式 row), and the 批量重練 control is gone; a user who is not an
  admin sees 無權限 at `/admin`, and an admin — the `role` column says so;
  `pnpm seed:demo` seeds such an account — finds 題庫管理後台 in the corner
  (R9, R10).
- An address that does not exist, a 數學 detail page whose id is not the
  user's, and a forced render failure answer in Traditional Chinese; a copy
  Sheet prints and marks as before this epic (R11; stage-2 PRD, Change
  boundary).

## Boundaries

- No door page; no route changes; nothing below the shell in 語文 changes.
- Out: the inside of the 數學 screens beyond their headers, content widths,
  tab titles and headings and the colors, strings and scrim the design's
  fix list names (design, EXPERIENCE.md, Voice and Tone; `ux-app-shell.md`,
  Beyond the shell). The Traffic Lights' text alternative and contrast, the
  recommendation card, the goal hero, the agent's chat and the admin tables
  wait for a 數學 spine.
- Out: the developer page `/math/dev/md`. It is behind the session and wears
  no shell: the one signed-in screen R2 and R3 do not reach, left as it is
  until the owner decides.
- Touch point: the shared header and the user corner (`src/app/_components/`)
  — become the page shell; owner: this epic.
- Touch point: the five earlier spine pairs — each gets one line naming what
  ux-app-shell supersedes in it, in this epic; owner: this epic.
- Superseded on the way: the phase-6 coach default that leaves "Math
  Champion" in two 數學 screens (AGENTS.md §What this is); AGENTS.md says so
  in this epic's change.
- Must not change: the sign-in card, the server actions, the database
  schema, the proxy's protected prefixes, the layout of the Sheet and of the
  訂正單 on paper.

## References

- parent — docs/initiative-exam-champion-stage-3/initiative-exam-champion-stage-3.md,
  Requirements
- design — docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/DESIGN.md
- experience — docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/EXPERIENCE.md,
  Contract for the implementer
- ux — docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/ux-app-shell.md,
  Beyond the shell: the fix list on 數學 screens
- design (the mocks) — docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/mockups/
- design (stage 1 and 2, the five earlier spine pairs) —
  docs/initiative-exam-champion-stage-1/tickets/epic-shengzi-list/ux-shengzi-list/,
  docs/initiative-exam-champion-stage-1/tickets/epic-sheet-print/ux-sheet-print/,
  docs/initiative-exam-champion-stage-1/tickets/epic-marking-loop/ux-marking-loop/,
  docs/initiative-exam-champion-stage-2/tickets/epic-recall-sheet/ux-recall-sheet/,
  docs/initiative-exam-champion-stage-2/tickets/epic-users/ux-users/

## Notes

- Decision: 2026-12-01, built as phase 7 (`.scratch/phase-7-app-shell/`, six
  code slices and the documents), merged to `main` the same day. The epic
  stays in-progress until the owner's confirmation and the deployment, as
  stage 2's epics do.
- Decision: 2026-12-01, the epic takes all eleven lines of the initiative;
  nothing is deferred and there is no second epic, since the shell is
  delivered in one piece.
- Decision: 2026-12-01, the tracer path: sign in where you meant to be,
  switch subject, move by the row, sign out. Its slices are cut in the issue
  tracker (`.scratch/phase-7-app-shell/epic-1-app-shell/`), as for every
  earlier epic, and committed on `main` before the worktree opens.
- Decision: 2026-12-01, the design is the UX run beside this file, final
  the same day; the epic was refined from the parent's lines alone, with no
  elicitation.
- Decision: 2026-12-01, the five earlier spine pairs get their one line in
  this epic, on the parent's reading of "开始".
- Waits on nothing: the epic needs no decision before its build; the
  developer page and the 數學 spine are open questions of the parent that
  touch none of its lines.
