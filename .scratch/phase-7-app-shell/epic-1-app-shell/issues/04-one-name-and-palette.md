# 04: One name and one palette

**What to build:** the tab of every screen reads its name and Exam Champion through one title template, the 語文 Sheet preview's tab alone staying the bare ASCII name; the printed 訂正單 names Exam Champion. The colors the design retires are replaced in place: the second blue by the primary indigo (the admin screens, the 題庫's filter chips), the status greens and reds by the success and danger pairs, the second amber by the warning pair, 對 by the darker green that holds AA, the two scrims by the one scrim; buttons take the common radius. A unit test reads the source and fails on a retired value, so it stays replaced.

Spec: [spec.md](../spec.md) (Implementation Decisions: tab titles through one template; one palette) · UI: [DESIGN.md](../../../../docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/DESIGN.md) (Colors, Typography, Shapes, Do's and Don'ts) and the run file's fix list · IDs: R5, R6.

**Blocked by:** 02-chinese-screens, 03-math-screens.

**Status:** ready-for-agent

- [x] the tab reads `<name> | Exam Champion` on 字庫, 列印練習紙, 批改, the marking view, 數學, 題庫, 學習本, 練習, 列印練習 (list and detail), 設定, 題庫管理後台 and 登入; the 語文 Sheet preview's tab is the bare `Exam Champion`
- [x] the printed 訂正單's header reads Exam Champion
- [x] no file under `src` contains `#2563eb`, `Math Champion`, `#16a34a`, `#dc2626`, `#fecaca`, `#fef9c3` or `#854d0e`, and a unit test keeps it so
- [x] 對 is `#047857` and 錯 `#e11d48`; the admin buttons and the 題庫's active chips are `#4f46e5`; saved and error lines use `#166534` and `#b91c1c`; 進行中 and 新收錄 the warning pair; the goal form and the agent's drawer share one scrim
- [x] buttons that were `rounded-lg` take the common radius; inputs keep theirs
- [x] typecheck, lint and the unit tests pass

- 2026-12-01, done by the agent session in the worktree. The guard was written first and failed on sixteen places in seven files, then the values were replaced and it passed. The root layout now carries `title: { default: "Exam Champion", template: "%s | Exam Champion" }`; thirteen screens set their own short name (the 數學 layout's one title for every 數學 screen is gone), the 語文 Sheet preview sets the absolute `Exam Champion`, and every tab was read back from a signed-in headless Chrome: 字庫, 列印練習紙, 批改 (both screens), 數學, 題庫, 學習本, 練習, 列印練習 (both), 設定, 題庫管理後台 and 登入 read `<name> | Exam Champion`, the preview the bare name. The printed 訂正單's header reads Exam Champion (PDF from headless Chrome). Colors: the second blue and its hover by the primary pair (the 新增題目 dialog, the tag manager, the 題庫's chips), the status greens and reds by the success and danger pairs (設定, 目標管理, the remove button's border), the second amber by the warning pair (進行中, 新收錄), the two scrims already one (`bg-slate-900/40`; only the goal form differed, the token in DESIGN.md is that built value), the standalone 已消滅 in success text, 對 `#047857` / 錯 `#e11d48` with their pressed shades one step darker. Twenty-six buttons on the 數學 screens took the common radius; inputs, selects, textareas and panels keep theirs. 161 unit tests (the guard among them), typecheck and lint pass.
