---
title: "UX run — The shell of the merged app: 語文 and 數學 under one roof"
status: final
created: "2026-12-01"
updated: "2026-12-01"
---

Run folder for the UX of the merged app's shell, 2026-12-01, fast path. It
sits beside its epic (epic-app-shell) since the stage-3 initiative was
created the same day.

- [DESIGN.md](DESIGN.md) — visual identity: how it looks.
- [EXPERIENCE.md](EXPERIENCE.md) — information architecture and behavior: how it works.
- `mockups/` — four HTML mocks of the shell, linked from the spines where each
  applies; the spines win on conflict:
  [key-list.html](mockups/key-list.html) (字庫, the three headers of today
  beside it), [key-math-home.html](mockups/key-math-home.html) (the 數學 home),
  [key-math-book.html](mockups/key-math-book.html) (學習本 at 1280px),
  [key-phone.html](mockups/key-phone.html) (under 768px).

## Why this run

The owner's line, verbatim: "以现在这个项目的结构帮我优化一下", sent with the
`bmad-ux` skill named. The five UX runs of stage 1 and stage 2 are final and
all stop before phase 6 merged math-champion (2026-11-30), so none of them
says how 語文 and 數學 sit under one sign-in. This run is read as that: the
shell of the merged app. Nothing else was answered before drafting: every
design call was the coach's. The owner said "开始" on the report that
offered them as a veto list; it is read as the go-ahead on all of them
(Decisions taken, below).

## Placement

The run was written loose at the `docs/` root, because no initiative existed
for it: the shell is outside stage 2's Requirements and Boundaries. When the
stage-3 initiative and its one epic were created on 2026-12-01, it moved into
the epic's folder, where every epic's UX run sits
(`docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/`).

## What the shell must do

Each line traces to a finding (F) in `.memlog.md` and to the flow that
carries it in `EXPERIENCE.md`. The stage-3 initiative lifts them into its
R1 to R11.

| # | The shell | From | Flow |
|---|---|---|---|
| S1 | One way in: `/` goes to 字庫; sign-in lands on the page asked for, else 字庫; no door page | F1 | 1 |
| S2 | The other subject is one tap from every signed-in screen | F1, F3 | 1 |
| S3 | Every signed-in screen shows who is signed in and a 登出 | F2 | 1 |
| S4 | Every screen of a subject is one tap from every screen of that subject; none depends on an empty state or the browser's back button to be reached | F6 | 2, 3, 4 |
| S5 | One name: Exam Champion in every tab title and on paper; a subject is 語文 or 數學; no screen says Math Champion | F4 | 1, 4 |
| S6 | One palette: one accent, one amber, one scrim; status text in the token pairs; the outcomes of 數學 in their own tokens | F5, F8 | 4, 5 |
| S7 | Two content widths | F7 | — (a rule of layout: `DESIGN.md`, Layout & Spacing) |
| S8 | Out of the way: not on paper, two rows on a phone | F15 | 2 |
| S9 | Nothing on screen names a requirement or the implementation, claims automatic marking, or stands in for a feature not built | F10 | 3 |
| S10 | 題庫管理後台 is invisible to every student and one tap for an admin | F6, 數學 PRD FR-37 | 5 |
| S11 | A page that is not the user's, or a render that fails, is answered in Traditional Chinese | F14 | 2, 4 |

## Decisions taken (2026-12-01)

The report of this run put twelve coach defaults to the owner as a veto list,
ending "你说开始我就在 worktree 里按这个顺序做". The owner answered "开始"
(the memlog has the quote). That is read as the go-ahead on all twelve and
on the two recommendations made beside them; they stay the coach's calls,
now unmarked lines of the spines. To change one, say its number: an Update
run revises this pair.

1. **Landing.** No door page: `/` and sign-in keep landing on 字庫, and the
   subject switch does the work a door would.
2. **Subject switch.** Two pills in the bar, 語文 then 數學, each going to its
   subject's first screen; never to the last screen visited.
3. **Nav rows.** 語文: 字庫, 列印練習紙, 批改. 數學: 首頁, 題庫, 學習本,
   列印練習, 設定. The h1 of `/math` becomes 數學; the row keeps math-champion's
   own word 首頁 for it.
4. **Names.** No on-screen wordmark, as stage 1; the tab title is
   `<screen> | Exam Champion` on every screen; the printed 訂正單's header
   reads Exam Champion in place of Math Champion.
5. **設定 belongs to 數學**, so it sits in the 數學 row only.
6. **題庫管理後台.** Unlisted on the student side; for an admin the user
   corner offers it.
7. **Two voices, one rule.** 語文 stays terse with no toasts; 數學 may exclaim
   and toast; on neither may a requirement id, an implementation word, a claim
   of automatic marking, or a placeholder control appear.
8. **Palette.** `#2563eb` retired app-wide; status text in `success-text` and
   `danger`; one amber pair; the 對 button one step darker (`#047857`) so its
   label holds AA.
9. **Widths.** Two: 896px for one-column screens, 1280px for 學習本 and
   題庫管理後台.
10. **Phone.** The bar is two rows under 768px; the screen's own actions move
    into the content.
11. **Not found and error.** Two root files answer in Traditional Chinese
    (`src/app/not-found.tsx`, `src/app/error.tsx`).
12. **Placement.** The folder now sits beside its epic (above).

## Still open

Three items that were not this run's to decide:

13. **`/math/dev/md`** — a developer page for the Markdown renderer is shipped
    behind the session. To remove it from the route tree, or to keep it out
    of production, is the owner's call; no recommendation was given and it
    stays as built.
14. **數學 has no spine.** Its screens are specified as built here. A 數學
    spine would take up what this run found and left: the Traffic Lights are
    told by color alone (each a `title`, nothing a screen reader gets), and
    their green and red sit under 3:1 on white; the goal form and the agent's
    drawer have no dialog semantics written down.
15. **The five earlier spines.** Each gets one line naming what this pair
    supersedes in it (the `page-shell` component of the five `DESIGN.md`
    files, the three header links that become the subject nav, the three
    stale lines of ux-users). Phase 7, the epic that builds this pair, adds
    them.

## Beyond the shell: the fix list on 數學 screens

Colors and names the spines rule on, screen by screen, so a build can work
through them (`DESIGN.md`, Colors and Typography). The strings are the second
table of `EXPERIENCE.md`, Voice and Tone:

| Where | Today | Becomes |
|---|---|---|
| 數學 home, h1 | Math Champion | 數學 |
| 設定, status text | `#16a34a`, `#dc2626` | `success-text`, `danger` |
| 目標管理 | notice `#16a34a`; 刪除 `#dc2626` on `#fecaca` | `success-text`; `danger` on `danger-bg` |
| 列印練習 list, 學習本 cards | 進行中, 新收錄 in `#fef9c3` / `#854d0e` | `warning-bg` / `warning-text` |
| 題庫, filter chips | active `#2563eb` | `primary` |
| 練習, 學習本, 列印練習 detail | standalone 已消滅 in `#059669` | `success-text` |
| Every 數學 screen | error lines in the rose red (`text-rose-600`), notes in `text-amber-700` | `danger`, `warning-text` |
| 題庫管理後台, 題目列表 | greyed 編輯 and 🖨️ 列印, placeholders titled 即將上線 and 隨列印 epic 上線 | removed until they exist; 下架 stays |
| 列印練習 detail, 練習 | 完成練習 and 對 in `#059669`; 錯 in `#e11d48` | `correct`; `wrong` |
| Printed 訂正單 header | Math Champion | Exam Champion |
| 題庫管理後台 | 無權限 card button, 新增題目 dialog, tag manager in `#2563eb` | `primary` |
| Every 數學 screen | one tab title, 數學 \| Exam Champion | `<screen> \| Exam Champion` |
| Every 數學 screen | `rounded-lg` primary buttons | `{rounded.xl}` |
| The Exam Goal form (新增目標, 編輯) | scrim `bg-black/40` | the one scrim, `rgba(15, 23, 42, 0.4)`, as the app's other four overlays |

## Next

Phase 7 builds this pair for epic-app-shell:
`.scratch/phase-7-app-shell/epic-1-app-shell/`. After it, a 數學 spine for
the inside of the 數學 screens, if the owner wants one (open item 14).
