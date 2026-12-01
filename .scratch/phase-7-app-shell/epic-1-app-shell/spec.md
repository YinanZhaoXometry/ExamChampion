Status: ready-for-agent

# Phase 7 · Epic 1 — One shell for 語文 and 數學 (spec)

Sources: BMad epic
`docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/epic-app-shell.md`
(R1 to R11, parent R1 to R11 → the UX run's S1 to S11), its UX spines
`.../ux-app-shell/DESIGN.md` and `EXPERIENCE.md` (status final — the UI
contract, with four mocks under `ux-app-shell/mockups/`), the stage-3
initiative (Constraints, Done when, Boundaries), the stage-1 and stage-2
spines for the inside of the 語文 screens (final; this phase supersedes only
their page shell), and the 數學 screens as phase 6 merged them (read as built;
the Math Champion PRD under `docs/math-champion/` for FR-37, A3, A8, NFR-1).
Stages 1 and 2 are the behaviour this phase must not set back.

The owner ordered the stage with one word, "开始", after reading the UX run's
veto list; the twelve coach defaults it listed stand as the design. Each
implementation decision below that is not the epic's or the spines' is a
"grilling default 2026-12-01", recorded here and in the issue that builds it.

## Problem Statement

Since 語文 and 數學 share one app, a family meets two half-apps. The two
subjects are reached from each other by one link in whichever header happens
to be on screen; the headers themselves come in three patterns, and on the
數學 screens there is no 登出 at all. Two 數學 screens have no standing way in:
題庫 is linked only from an empty state, and the list where a parent grades
has no link back once a session is created. The app still calls itself Math
Champion in two places, paints a second blue that the design rejects, and
answers a missing page or a failed render in the framework's English.

## Solution

Every signed-in screen wears one shell: a white bar with the screen's name,
the screen's own actions, a two-pill subject switch (語文, 數學) and the user
corner, over a row that names the screens of the subject on screen. From any
screen the other subject is one tap, every screen of the subject on screen is
one tap, and 登出 is one tap. Nothing else about the routes changes: `/` still
goes to the 字庫 and there is no door page. The app is Exam Champion in every
tab title and on the 訂正單, the colors follow the one palette of the design,
the strings on the 數學 screens stop naming the app's insides, and a page that
is missing or fails answers in Traditional Chinese.

## User Stories

1. As a parent, I want the other subject one tap from every screen, so that I do not go back to a header that happens to have the link. (R2)
2. As a student, I want the same switch on the 數學 screens, so that moving between subjects feels like one app. (R2)
3. As a parent, I want to stay on the 字庫 when I open the app or sign in with no page asked for, so that the 語文 loop starts where it always did. (R1)
4. As a parent who opened a 數學 address while signed out, I want to land back on it after signing in, so that a lost session costs one sign-in. (R1)
5. As a user, I want every signed-in screen to show who is signed in and a 登出, so that I can leave from wherever I am. (R3)
6. As a user who signed in with Google, I want my Google name in the corner, so that it reads as my account. (R3)
7. As an email user, I want my address in the corner, so that I can tell which account is open. (R3)
8. As a parent, I want 字庫, 列印練習紙 and 批改 always one tap away on the 語文 screens, so that the week's loop runs from any screen. (R4)
9. As a student, I want 首頁, 題庫, 學習本, 列印練習 and 設定 always one tap away on the 數學 screens, so that nothing depends on an empty state or the browser's back. (R4)
10. As a parent, I want the place where I grade a 列印練習 to be a standing destination, so that I find Saturday's sheet on Monday. (R4)
11. As a student with a full Study Book, I want 題庫 in the row, so that I can add questions without typing an address. (R4)
12. As a user, I want the row to show which screen I am on, so that I know where I am at a glance. (R4)
13. As a user, I want the tab of every screen to read its name and Exam Champion, so that I can tell my tabs apart. (R5)
14. As a parent, I want the 語文 Sheet preview's tab to stay the bare ASCII name, so that a printed header never carries a character the Sheet asks for. (RULE-4)
15. As a student, I want the printed 訂正單 to say Exam Champion, so that the paper names the app I use. (R5)
16. As a user, I want no screen to say Math Champion, so that the app has one name. (R5)
17. As a user, I want one accent across both subjects, so that the admin screens and the 題庫 look like the rest of the app. (R6)
18. As a student, I want 對 and 錯 told in their own green and red, so that an outcome does not read as an error. (R6)
19. As a student with low vision, I want the 對 button's label to hold AA contrast, so that I can read it. (R6)
20. As a user, I want saved and error lines in the same two colors everywhere, so that a color means one thing. (R6)
21. As a user, I want one content width for one-column screens and one for the wide ones, so that the pages line up. (R7)
22. As a parent on a phone, I want the bar in two rows with the row scrolling sideways, so that nothing overflows. (R8)
23. As a parent, I want the 語文 Sheet and the 數學 訂正單 to print without the bar and the row, so that the paper is only the exercise. (R8)
24. As a student, I want the 設定 screen to say only what each setting does for me, so that I am not shown transactions or requirement numbers. (R9)
25. As a student, I want the 判分方式 row to say that I report 對 or 錯 myself, so that the screen does not claim the app marks by itself. (R9)
26. As a student, I want no greyed button for a feature that does not exist, so that I do not wait for it. (R9)
27. As a student, I want an unavailable question explained in plain words, so that I know what to do next. (R9)
28. As an admin, I want 題庫管理後台 in my user corner, so that I have a way in. (R10)
29. As a student, I want nothing on my screens to lead to 題庫管理後台, so that the back office stays out of sight. (R10)
30. As a user who follows a bad link, I want the page to answer in Traditional Chinese with a way back, so that I am not shown an English error. (R11)
31. As a user on a screen that fails to render, I want a Traditional Chinese page with 重新載入, so that I can recover. (R11)
32. As a parent, I want entering, picking, printing and marking to work exactly as before, so that this phase costs stage 1 nothing. (epic Boundaries)
33. As a student, I want practising, grading and the agent to work exactly as before, so that this phase costs 數學 nothing. (epic Boundaries)

## Implementation Decisions

Each is a grilling default of 2026-12-01 unless it cites the epic, the spines
or the stage-3 initiative.

- **One page shell component.** The shared header of phase 5 becomes the page
  shell. It takes the screen's name (its one h1), the signed-in user, an
  optional slot of the screen's own actions, and which of the two content
  widths the screen uses. It renders, in order: the bar — name, actions,
  subject switch, user corner — and the subject nav row under it. A screen
  renders the shell; it never hand-rolls a header. (DESIGN.md, Components;
  EXPERIENCE.md, Component Patterns, Page shell)
- **A pure model behind the shell.** One pure module owns the two nav rows
  (labels, paths, order), the mapping from a path to the subject on screen
  (語文, 數學, or none for `/admin` and unknown paths), and the mapping from a
  child screen to the nav item it marks (a Sheet preview marks 列印練習紙, a
  marking view marks 批改, a 練習 marks 學習本, a 列印練習 detail marks
  列印練習). The switch and the row are client components that read the path
  and call the model, so no screen passes its subject by hand.
  (EXPERIENCE.md, Information Architecture)
- **The switch and the row are links.** 語文 goes to the 字庫 and 數學 to its
  home; the current one carries `aria-current`. On `/admin` no subject is
  current and no row shows. (EXPERIENCE.md, Component Patterns)
- **The corner shows a name, and the session read gives it.** The signed-in
  user the session read returns gains the account's name and role. The corner
  shows the name Google sent, else the email address — never 匿名, since it is
  the user's own corner; this is one more pure function beside the one that
  names an uploader in the 題庫. For an admin the corner carries one quiet
  link more, 題庫管理後台. (EXPERIENCE.md, Component Patterns, User corner)
- **Header links to other screens retire.** ✅ 批改 and 🖨️ 列印 in the 字庫's
  bar, 返回字庫 in the bar of the picker and the sessions list, 返回批改列表
  in the marking view's bar, 返回首頁 on the 數學 screens and 返回學生端 on the
  admin: the row replaces them. Back links inside the content stay as each
  screen's spine has them. (EXPERIENCE.md, Information Architecture)
- **The 列印練習 detail keeps its three actions in the bar.** 顯示全部答案,
  合訂列印 and 完成練習 depend on state that lives in the client; the screen
  is split the way the Study Book's batch bar already is — a client provider
  owns the state, the page passes the shell (with the actions as its slot)
  and the body through it as children. The bar's name is the session's title;
  the ← 返回列表 link goes, since the row marks 列印練習.
- **Widths and padding.** Every one-column screen at 896px; 學習本 and
  題庫管理後台 at 1280px. The 數學 home, 設定 and 練習 narrow to 896px, the
  admin widens to 1280px; the content starts 24px under the row.
  (DESIGN.md, Layout & Spacing)
- **Under 768px the bar is two rows**: the name and the corner, then the
  switch beside a nav row that scrolls sideways with its end faded. A
  screen's own actions leave the bar for the top of the content, full-width.
  (EXPERIENCE.md, Responsive & Platform)
- **On paper the shell is not printed.** The 語文 Sheet preview and the 數學
  列印練習 detail render the shell as print-hidden; each keeps its own
  print view as built. (EXPERIENCE.md, State Patterns, On paper)
- **Tab titles through one template.** The root layout declares the app name
  as the default title and `<name> | Exam Champion` as its template; each
  screen sets its own short name. The 語文 Sheet preview sets the absolute
  title `Exam Champion`, which the template does not touch. The 數學 layout's
  single title for every 數學 screen is removed. (DESIGN.md, Typography)
- **One palette, written as the repo writes colors.** The retired values are
  replaced in place by the tokens of the design: the second blue by the
  primary indigo (the admin screens, the 題庫's filter chips); the status
  greens and reds by the success and danger pairs; the second amber by the
  warning pair; 對 by the darker green that holds AA, 錯 as built; the two
  scrims by the one scrim. Buttons that were `rounded-lg` take the radius of
  every other button; inputs keep theirs. No Tailwind theme tokens are
  introduced (initiative, Decision 2026-12-01). (DESIGN.md, Colors, Shapes)
- **Strings on the 數學 screens** follow the second table of the design's
  Voice and Tone: the goal's empty state without its requirement id; the
  設定 intro in plain words; the 判分方式 row saying the student reports
  對 or 錯; the greyed 批量重練 button removed; the unavailable question in
  plain words. The home's h1 reads 數學 and the 訂正單's header reads Exam
  Champion. (EXPERIENCE.md, Voice and Tone)
- **A not-found page and an error page at the root of the routes.** The
  not-found page is a server component: inside the shell when there is a
  session, a bare card when there is none; its button reads 返回首頁 under
  `/math` and 返回字庫 elsewhere. The error page is a client component, as a
  route boundary must be: the bare card, 重新載入 and a quiet link back. The
  語文 screens' own not-found lines stay and gain the shell around them;
  the two 數學 detail pages' not-found now lands on the root page.
  (EXPERIENCE.md, Component Patterns, Not-found card and Error card)
- **Nothing below the shell changes.** Routes, the sign-in page and card, the
  proxy's protected prefixes, the server actions, the database schema and the
  two print views are as before. The 數學 screens keep reading the session the
  way math-champion wrote it. (epic, Boundaries)

## Testing Decisions

- A good test checks behavior at a pure seam: a function's output for an
  input, never how a component renders. The repo has no component, database
  or end-to-end tests; the screens are verified by running the app.
- **Tested with unit tests:** the shell's pure model — the subject of every
  route prefix and of an unknown path, the child-to-parent mapping of every
  child screen, and the two rows in their order and labels; the corner's
  name — a Google name kept, an email shown, 匿名 never; and one guard that
  reads every source file and fails on a retired value (`#2563eb`,
  `Math Champion`, the retired greens, reds and ambers), so the epic's "no
  file under src contains" check stays true after this phase. Prior art: the
  pure seams beside each feature (`display-name.test.ts` for a name function;
  `filters.test.ts` and `view.test.ts` in the list domain for a mapping).
- **Verified by running the app**, as phases 4 to 6 did: typecheck, lint, the
  unit tests and a production build pass; then on a local server, signed in
  as a user and as an admin, every signed-in screen opens with the shell;
  signed out, each sends to `/login` with the page as the place to come back
  to; the switch and the row lead where the design says; the tab titles read
  as designed; a phone viewport shows two rows; the two print views print the
  paper alone (printed to PDF from headless Chrome); an unknown address and
  a 數學 detail id that is not the user's answer in Traditional Chinese.

## Out of Scope

- The inside of the 數學 screens beyond the colors and strings the design's
  fix list names: the Traffic Lights' text alternative and contrast, the
  recommendation card, the goal hero, the agent pane, the admin tables.
- Tailwind theme tokens for the colors.
- The developer page `/math/dev/md`: it stays as it is until the owner
  decides (initiative, Open question).
- A door page; any route change; anything below the shell in 語文.
- A spine for the 數學 screens; the production deployment.

## Further Notes

- The owner's "开始" took the twelve defaults of the UX run as written
  (ux-app-shell.md, Decisions taken). The one open item this phase touches is
  the developer page, which it leaves alone.
- The build runs in a standalone worktree as phase 7, per the repo's rules;
  the BMad epic is `epic-app-shell`, mapped one-to-one to this directory as
  docs/agents/issue-tracker.md records.
