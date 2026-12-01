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
| 04 | one-name-and-palette | Tab titles through one template; Exam Champion on the 訂正單; the retired colours, radii and scrims replaced; a guard test | 02, 03 | ⬜ todo | with 06 |
| 05 | plain-words | The strings of the Voice and Tone table on the 數學 screens | 04 | ⬜ todo | with 06 |
| 06 | not-found-and-error | The root not-found page and error page, in Traditional Chinese | 01 | ⬜ todo | with 02–05 |
| 07 | docs-and-spines | The five earlier spines get their line; the map, AGENTS.md, CONTRIBUTING.md and the tracker mapping carry phase 7 | 02–06 | ⬜ todo | no |
| 08 | refactor-sweep | Cleanup only, waits on 01–07; the full verification once more | 01–07 | ⬜ todo | no |

## Status overview

Planned 2026-12-01 on the owner's "开始", in the main checkout; built in the
worktree `../exam-champion-phase-7` on `phase/7-app-shell`. The slices run in
order in one session: 01 is the tracer bullet (model → shell → one screen),
02 and 03 carry it onto the two subjects, 04 and 05 are the colors, names and
strings the design rules on, 06 the two root pages, 07 the documents, 08 the
cleanup. The breakdown was not put to the owner (absent); it is the coach's.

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
