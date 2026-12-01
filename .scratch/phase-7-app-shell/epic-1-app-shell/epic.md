# Epic 1 — One shell for 語文 and 數學 (phase-7-app-shell)

Spec: [spec.md](spec.md) · BMad epic:
[epic-app-shell.md](../../../docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/epic-app-shell.md)
· UI contract:
[ux-app-shell/DESIGN.md](../../../docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/DESIGN.md)
and
[EXPERIENCE.md](../../../docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/EXPERIENCE.md)

## Slices

| # | Slice | Delivers | Blocked by | Status | Parallelizable |
|---|---|---|---|---|---|
| 01 | shell-tracer | The page shell (bar, subject switch, subject nav, user corner) and its pure model with tests; the session's name and role; the corner's name; the 字庫 wears it | — | ✅ done | no |
| 02 | chinese-screens | The other four 語文 screens wear the shell; the header links to other screens retire; the preview's shell is print-hidden; the /list skeleton carries the row | 01 | ✅ done | with 03, 06 |
| 03 | math-screens | The 數學 screens and /admin wear the shell; the 列印練習 detail keeps its three actions in the bar; two content widths | 01 | ✅ done | with 02, 06 |
| 04 | one-name-and-palette | Tab titles through one template; Exam Champion on the 訂正單; the retired colours, radii and scrims replaced; a guard test | 02, 03 | ✅ done | with 06 |
| 05 | plain-words | The strings of the Voice and Tone table on the 數學 screens | 04 | ✅ done | with 06 |
| 06 | not-found-and-error | The root not-found page and error page, in Traditional Chinese | 01 | ✅ done | with 02–05 |
| 07 | docs-and-spines | The five earlier spines get their line; the map, AGENTS.md, CONTRIBUTING.md and the tracker mapping carry phase 7 | 02–06 | ✅ done | no |
| 08 | refactor-sweep | Cleanup only, waits on 01–07; the full verification once more | 01–07 | ✅ done | no |

## Status overview

Planned 2026-12-01 on the owner's "开始", in the main checkout; built in the
worktree `../exam-champion-phase-7` on `phase/7-app-shell`. The slices run in
order in one session: 01 is the tracer bullet (model → shell → one screen),
02 and 03 carry it onto the two subjects, 04 and 05 are the colors, names and
strings the design rules on, 06 the two root pages, 07 the documents, 08 the
cleanup. The breakdown was not put to the owner (absent); it is the coach's.

## Code review (2026-12-01, before the merge)

Two fresh-context reviewers read `git diff main...HEAD` after the six code
slices: one against the repo's standards and the smell baseline, one against
the spec, the epic and the UI contract. Every finding was fixed in the
commit "app-shell: review fixes" except the two named last.

- **The printed 訂正單 had a blank first page.** The screen half of the
  detail page was not print-hidden, so it took page 1 and the paper page 2;
  the issue-03 check had read the PDF's text, not its page count. The whole
  screen half is `print-hidden` now: one page, the paper first.
- **Reading order.** The bar's DOM ran name, corner, switch, row, actions;
  the accessibility floor says name, actions, switch, corner, row. The DOM
  follows the floor and the grid places the five where each breakpoint wants
  them.
- **The 練習 toast covered the bar** (`fixed top-6`) for its few seconds. It
  sits below the shell now (`top-28`): one class on a 數學 screen, a
  deviation from "the shell changes no screen" recorded here.
- **The not-found page said 找不到這一頁 twice** (the bar's h1 and the
  card's) and set no tab title. Under the shell the card adds no title; the
  tab names the page.
- **Off the token set:** error lines in the rose of a wrong light (danger
  now), notes in a second amber (warning text), the standalone 已消滅 on the
  列印練習 detail in success text, a retry button in named indigo, two
  hover borders in named rose. The pressed shades of 對 and 錯 became two
  tokens of the design (`correct-pressed`, `wrong-pressed`).
- **Two placeholder buttons in the admin question table** (greyed 編輯 and
  🖨️ 列印, one titled 隨列印 epic 上線) went: R9. 下架 stays.
- **The developer page's tab** lost its title with the 數學 layout's; the
  layout keeps a default for a screen under it that sets none.
- **Standards:** seven metadata comments in the files that came from
  math-champion now read in Traditional Chinese like their neighbours; the
  無權限 card page is 896px wide like its bar; a test no longer says
  "account"; the role is narrowed to its two values (`toRole`, tested;
  `signedInUserOf` for a screen that reads the library's session itself);
  the subject code is `chinese`, not an ISO code; one `isUnder` rule and one
  primary-button recipe are shared where three copies had grown.

Left, with the reason: the page half of the shell (the `min-h-screen`
wrapper and `<main>`) is still hand-rolled on eighteen screens — a wrapper
for it is a refactor of every screen, out of a cleanup-only sweep; and the
toast's own colors are the 數學 screens' (a 數學 spine).

## Done when (epic level, from the BMad epic)

- Signed in on any screen of either subject, one tap on the other subject
  opens that subject's first screen, and the bar shows who is signed in and
  登出.
- Every screen of the subject on screen is one tap away; on 數學, 題庫 and the
  列印練習 list with a Study Book that is not empty.
- Every tab title reads `<screen> | Exam Champion`, the 語文 Sheet preview's
  excepted; the printed 訂正單's header reads Exam Champion; no file under
  `src` contains `#2563eb` or `Math Champion`.
- Under 768px the bar is two rows; printed, the Sheet and the 訂正單 carry
  none of the shell.
- 設定 carries no requirement id and no word about transactions; its 判分方式
  row says the student reports 對 or 錯.
- A non-admin sees 無權限 at `/admin`; an admin finds 題庫管理後台 in the
  corner.
- An address that does not exist, and a 數學 detail page whose id is not the
  user's, answer in Traditional Chinese.
- A copy Sheet prints and marks as before.
