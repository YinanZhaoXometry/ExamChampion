---
title: "Experience — The shell of the merged app: 語文 and 數學 under one roof"
sources:
  - ../../../../initiative-exam-champion-stage-1/tickets/epic-shengzi-list/ux-shengzi-list/EXPERIENCE.md
  - ../../../../initiative-exam-champion-stage-1/tickets/epic-sheet-print/ux-sheet-print/EXPERIENCE.md
  - ../../../../initiative-exam-champion-stage-1/tickets/epic-marking-loop/ux-marking-loop/EXPERIENCE.md
  - ../../../../initiative-exam-champion-stage-2/tickets/epic-recall-sheet/ux-recall-sheet/EXPERIENCE.md
  - ../../../../initiative-exam-champion-stage-2/tickets/epic-users/ux-users/EXPERIENCE.md
  - ../../../../math-champion/product/prd-math-champion/prd-math-champion.md
  - ../../../../../.scratch/phase-6-merge-math-champion/epic-1-merge-math-champion/spec.md
status: final
created: "2026-12-01"
updated: "2026-12-01"
---

# Exam Champion — The Shell Experience Spine

> The chrome every signed-in screen of the merged app shares: how 語文 and 數學 are entered, told apart and left. Visual identity: `DESIGN.md`; token references in braces below resolve against its frontmatter. The inside of each screen belongs to its own spine — stage 1's and stage 2's for 語文, as built for 數學 — and this spine states only what the merge adds or supersedes. The run file, `ux-app-shell.md`, lists the eleven things the shell must do (S1–S11) and the open items.

## Foundation

Responsive web, desktop-first, phone-usable, zh-Hant only, light theme only. No UI system — no shadcn, no component library: the shell is hand-rolled Tailwind utility classes specified by `DESIGN.md`, one component tree rendered by every signed-in screen. The deployed site is the product; no native app, no install.

Two people sit at the screen, one at a time. On 語文 screens it is the parent, who operates everything while the child only ever writes on paper (stage-1 RULE-1). On 數學 screens it is the student, who practises and reports 對 or 錯 under the parent's management, on the one account a family shares (數學 PRD, A8). The shell is the one part both read.

Superseded in part in phase 11 (2026-12-06), by the owner's decision of 2026-12-05, 「紙上为主」: 數學 now leads with 列印練習 — the child writes on paper and the parent grades, as on 語文 — and the screen route (單題死磕) is the optional one. The sentence above still says who sits at the screen when that route is taken. The decision is `docs/adr/0001-math-leads-on-paper.md`.

This spine owns the page shell, the subject switch, the subject nav, the screen actions in the bar, the user corner, the tab title, the not-found and error answers, and the token set of the whole app. It supersedes in the five earlier spine pairs, and only: their `page-shell` component; the "reached from" of the 字庫's header bar, the picker's 列印 link and the sessions list's 批改 link, all three now the subject nav; and three lines of ux-users that phase 6 made stale ("There is no settings screen", "No social sign-in buttons", the corner on five 語文 headers). Everything else in them stands.

Routes are unchanged: 語文 at the root (`/list`, `/print`, `/marking`), 數學 under `/math`, `/admin` where it is, the proxy's protected prefixes as they are. One subject sits at the root and the other under a prefix; that asymmetry is noted, not changed (the stage-1 and stage-2 screens, tests and spines are written against these paths).

Stakes: a family tool opening to a few families (open sign-up, the owner 2026-11-29). The family in the flows is illustrative. Every design call was the coach's default of 2026-12-01; the owner said "开始" on the report that offered them as a veto list, which the coach read as the go-ahead, and the memlog has the quote and each call.

## Information Architecture

| Surface | Path | Reached from | Purpose | Inside owned by |
|---|---|---|---|---|
| 登入 / 註冊 | `/login` | A signed-out visit to any screen; 登出 | The one screen without a session | ux-users |
| **語文** | | | | |
| 字庫 | `/list` | `/`; sign-in with no page asked for; the switch; the row | Every 生字詞 with its 年級, state and hint | ux-shengzi-list, ux-recall-sheet |
| 列印練習紙 (picker) | `/print` | The row | Pick a Batch, choose 抄寫 or 默寫 | ux-sheet-print, ux-recall-sheet |
| 練習紙預覽 | `/print/[id]` | 生成練習紙 | The Sheet as it prints; pinyin and hint correctable | ux-sheet-print, ux-recall-sheet |
| 批改 (list) | `/marking` | The row | The Sheets printed, newest first, 待批改 or 已批改 | ux-marking-loop |
| 批改 (view) | `/marking/[id]` | The list | Mark each 生字詞 未會 or 已會 | ux-marking-loop |
| **數學** | | | | |
| 數學 (首頁) | `/math` | The switch; the row | The nearest Exam Goal's countdown, recommendations, the goals, the way into the Study Book | As built (數學 PRD FR-6 to FR-9) |
| 題庫 | `/math/bank` | The row | The public Question Bank: filter, 匯入學習本, print one, vote | As built (FR-5, FR-33 to FR-36) |
| 學習本 | `/math/book` | The row; the home's card | The Study Book: questions with their Traffic Lights, the question detail, the agent | As built (FR-10 to FR-20) |
| 練習 | `/math/practice/[id]` | 學習本, ⚡單題死磕 | One Variant of a Mother Question; self-report 對 or 錯 | As built (FR-21 to FR-28) |
| 列印練習 (list) | `/math/print` | The row | The Print Sessions in progress and done; the picker | As built (FR-29, FR-31) |
| 列印練習 (detail) | `/math/print/[id]` | The list; on creating a session | The 訂正單 and the grading | As built (FR-30 to FR-32) |
| 設定 | `/math/settings` | The row; the home's card when no grade is set | Grade, 消滅閾值, 紅綠燈窗口 | As built (FR-6, FR-13, FR-14) |
| **Back office** | | | | |
| 題庫管理後台 | `/admin` | The address; the corner, for an admin | Tags and questions | As built (FR-3, FR-4, FR-37) |
| Not found, error | Any | An id that is not the user's; a failed render | An answer in Traditional Chinese | This spine |

- **No door page.** `/` redirects to `/list`; sign-in lands on the page named in `callbackURL` when it is a path inside the app, else `/list`. The switch makes a door unnecessary: from any screen the other subject is one tap, and a family that uses one subject never passes through a page it does not need (phase 6 had left where sign-in lands for the owner).
- **The switch** (two pills, 語文 and 數學) sits in the bar of every signed-in screen: 語文 goes to `/list`, 數學 to `/math`.
- **The subject nav** (the row, below) names the screens of the subject on screen, in working order: 語文 — 字庫, 列印練習紙, 批改; 數學 — 首頁, 題庫, 學習本, 列印練習, 設定. Every item is always listed, whatever the screen has to show. A child screen marks its parent: the 練習紙預覽 marks 列印練習紙, the 批改 view marks 批改, 練習 marks 學習本, a 列印練習 detail marks 列印練習 (首頁 is math-champion's own word for `/math`, kept; the h1 of that screen is 數學).
- **Back links leave the bar.** 返回首頁 on the 數學 screens, 返回學生端 on 題庫管理後台, and ✅ 批改 / 🖨️ 列印 / 返回字庫 in the 語文 bar retire: the row is the way around. Back links inside the content (返回批改, the Sheet preview's toolbar, 返回 on 練習) stay as each screen's spine has them.
- **題庫管理後台 is unlisted.** No subject nav names it, and nothing on the student side points to it (數學 PRD FR-37); an admin finds it in the user corner.
- **設定 is a 數學 screen.** Its settings are the grade that filters recommendations, the mastery threshold and the lights window (FR-6, FR-13, FR-14), so it sits in the 數學 row only. 語文 keeps no settings; for the account, 登出 is still the only action.
- `/math/dev/md`, a developer page for the Markdown renderer, is reachable behind the session and is not a surface of this architecture: `ux-app-shell.md` lists it among the open items.

→ Composition reference: `mockups/key-list.html` (字庫 with the shell, the three headers of today beside it), `mockups/key-math-home.html` (the 數學 home), `mockups/key-math-book.html` (學習本 at the wide width), `mockups/key-phone.html` (the shell under 768px). Spines win on conflict.

## Voice and Tone

Microcopy. The aesthetic posture lives in `DESIGN.md`; each subject's voice lives in its own spine or, for 數學, as built. The shell's strings are plain Traditional Chinese, terse, for the parent and the student alike.

| Do | Don't |
|---|---|
| 語文 / 數學 | 中文 / Math / Math Champion |
| 字庫 / 列印練習紙 / 批改 | 列印 alone for 語文's picker (it collides with 數學's 列印練習) |
| 首頁 / 題庫 / 學習本 / 列印練習 / 設定 | 總覽 / 題庫管理 / 設定頁 |
| 登出 | 登出帳號 / 你確定要登出嗎？ |
| 找不到這一頁 | 404 · This page could not be found. |
| 版面出了問題，請重新載入。 | Application error: a client-side exception has occurred. |
| 題庫管理後台 | 管理端 / 後台系統 |


**Two voices, one rule about the app's insides.** 語文 screens stay terse with no toasts; 數學 screens may exclaim and toast (答對！連對 2/3 次), as built. What no screen of either subject may carry:

| Don't (on screen today) | Do |
|---|---|
| 還沒有考試目標——建立一個，首頁會開始倒計時（FR-7/8）。 | The same sentence without the id. |
| 年級與判定參數；消滅閾值變更時會在同一事務內重放作答軌跡，年級或閾值變更後自動更新首頁推薦。 | 年級、消滅閾值與紅綠燈窗口；改動後首頁推薦會自動更新。 |
| 判分方式：自動判分（屏幕作答與紙本批改） | 判分方式：自己報 對 / 錯（屏幕作答與紙本批改） — the app marks nothing itself (數學 PRD A3) |
| A greyed 批量重練 button titled 仍在規劃中 | Nothing, until the feature exists |
| 題目暫不可用（可能已下架）；移出後可重新導入可見的版本。 | 這道題已下架。移出後可以重新匯入。 |

The strings found are a fix list in `ux-app-shell.md`, not a restyle of 數學.

## Component Patterns

Behavioral. Visual specs in `DESIGN.md`, section Components.

| Component | Use | Behavioral rules |
|---|---|---|
| Page shell | Every signed-in screen | Top to bottom: the bar, the row, the content. One `<header>`; its h1 is the screen's name (the 列印練習 detail: the session's title), and headings in the content start at h2. The bar and the row are not printed on the two previews (`.print-hidden`). A new screen renders the shell; it never hand-rolls a header. |
| Subject switch | The bar, right of the screen's actions | Two links, 語文 then 數學. The subject on screen is the current one (`aria-current="page"`, primary fill); the other is a plain pill. Either goes to the first screen of its subject: a full page change, so the browser's back returns. It never opens a menu and keeps no memory of where the user was. On 題庫管理後台 neither is current. |
| Subject nav | Under the bar | The screens of the subject on screen, as links; the current one `aria-current="page"`. The row of the other subject is not shown. An item whose screen is empty still shows (批改 with no Sheet yet leads to its own empty state). |
| Screen actions | The bar, between the name and the switch | Only what acts on this screen: ＋ 新增生字詞 and 📋 批量貼上 on 字庫; 顯示全部答案 / 收起全部答案, 合訂列印, 完成練習 on a 列印練習 detail. A link to another screen is never an action here; it is a nav item. |
| User corner | The bar, right end | The name of who is signed in (the name Google sent, else the email address; never 匿名 — it is the user's own corner), then the button 登出. 登出 disables while it runs, ends the session and lands on `/login`; nothing asks for confirmation. A failure shows 儲存失敗，請再試一次 beside the button and the user stays signed in. For an admin, the quiet link 題庫管理後台 sits before 登出. |
| Tab title | Every screen | The screen's name, ` \| Exam Champion`. 題庫管理後台 has its own. The 語文 Sheet preview keeps the bare ASCII `Exam Champion` (before this run every 數學 screen shared one tab title). |
| Not-found card | 數學 detail pages with an id that is not the user's; any unknown address | `{components.not-found-card}`: 找不到這一頁, one body line, one `{components.button-primary}` — 返回首頁 under /math, 返回字庫 elsewhere. Inside the shell when there is a session; the bare card when there is none. 語文's two cards keep their lines (找不到這份練習紙, 找不到這份練習記錄) and gain the shell around them. The same recipe, with 題庫管理後台僅限網站管理員使用。, is the 無權限 card of /admin. |
| Error card | Any screen whose render fails | The same card bare (no shell: the boundary is a client component and reads no session): 版面出了問題，請重新載入。, `{components.button-primary}` 重新載入, a quiet link 返回字庫. |
| Modal overlay | The 數學 goal form; the agent's drawer; the 新增題目 dialog; the manual-entry dialog | Visual only, here: the one scrim of `DESIGN.md`, which the last three already have. Focus, Esc and dismiss stay as each screen has them; a 數學 spine specifies them. |

## State Patterns

| State | Surface | Treatment |
|---|---|---|
| Signed out | Any screen but `/login` | The proxy sends the visit to `/login?callbackURL=<the path asked for>`; only a path inside the app is honored (ux-users). |
| Session ends mid-use | Any screen | The next visit goes to `/login` with `callbackURL`; a server action answers `unauthorized` and the screen goes to `/login` (as built). |
| Signed in, first screen | `/list` | The List, or 尚未錄入生字詞 for a new user (ux-shengzi-list, ux-users). The switch is already in the bar: 數學 is one tap from the first screen on. |
| Cold load | `/list`; the 數學 screens | `/list` shows its skeleton rows (ux-shengzi-list). The 數學 screens are blocking routes: the page arrives whole and nothing shows before it (as built). |
| Nothing yet in 數學 | 數學 home | No grade: the recommendation section is the dashed card 先去設定年級 with 前往設定. No Exam Goal: 還沒有考試目標. No Study Book question: 學習本還是空的. All as built; the row is the same as on any other day. |
| Not an admin at `/admin` | 題庫管理後台 | The 無權限 card inside the shell, its button in `{components.button-primary}` (today `#2563eb`); the switch is the way out. |
| Admin at `/admin` | 題庫管理後台 | The tables at `{spacing.wide-max}`; the corner carries 題庫管理後台; neither subject is current. |
| Switching subject | Any screen | A page change to the other subject's first screen. Nothing is kept of where the user was; the browser's back returns. |
| Signing out | The corner | 登出 disables while it runs, then `/login`. On failure: 儲存失敗，請再試一次 beside the button, still signed in. |
| Not found | `/math/practice/[id]`, `/math/print/[id]`; an unknown address | The not-found card, in Traditional Chinese (today Next.js's English default). |
| Render failed | Any screen | The error card, in Traditional Chinese (today Next.js's English default). |
| On paper | 練習紙預覽; 列印練習 detail | The bar and the row are not printed; the paper is the Sheet's or the 訂正單's, per its own spine. |

## Interaction Primitives

- Pointer, touch and keyboard; no shortcuts, no command palette.
- The switch and the row are links: Tab reaches them, Enter follows, the browser's back returns, a long-press offers the usual link menu on a phone.
- 登出 is a button, never a link; its error is announced (`aria-live="polite"`).
- Printing stays the user's press on a preview; the browser prints the paper alone.
- Banned in the shell: a drawer menu, a hamburger, a breadcrumb, a confirmation on 登出.

## Accessibility Floor

Behavioral. Visual contrast lives in `DESIGN.md`.

- One `<header>` per page; the screen's name is its only h1; content headings start at h2.
- The switch is a `<nav aria-label="科目">`; the row a `<nav>` labelled with the subject's name (科目導覽：語文). The current item of each carries `aria-current="page"`. No item is icon-only.
- Reading order is the order on screen: the name, the screen's actions, the switch, the corner, the row, the content.
- Visible focus on every pill, nav item, link and button; the keyboard path works even though pointer is primary.
- Where the shell tells state, it tells it in words as well as color: the current screen is named by its item's text, a not-found is a sentence, a failed 登出 is a sentence.
- A page that is not found or fails answers in the page's language, Traditional Chinese — never a framework default in English.
- Dialog and drawer behavior follows ux-shengzi-list's floor (role=dialog, aria-modal, focus held inside) wherever a 數學 screen opens one.

## Responsive & Platform

Triggered by the two widths of the app and by the parent's phone (ux-shengzi-list, ux-marking-loop).

| Breakpoint | Behavior |
|---|---|
| ≥ md (768px+) | One bar: the name at left; the actions, the switch and the corner at right. The row under it. Content at `{spacing.content-max}`, or `{spacing.wide-max}` on 學習本 and 題庫管理後台. 學習本 keeps its three columns from 1024px (數學 PRD NFR-1). |
| < md (phone) | The bar is two rows: the name and the corner (the name truncates with an ellipsis), then the switch beside a subject nav that scrolls sideways with its end faded (`mockups/key-phone.html`). The screen's own actions leave the bar for the top of the content, full-width, as ux-shengzi-list already has the two entry buttons. |
| Print | On the two previews the shell is not printed; everything else prints as it does today. |

## Inspiration & Anti-patterns

- **Lifted from stage 1:** the whole identity (slate neutrals, white cards, one indigo accent, Arial and the system CJK face), the header-bar shell of the 字庫, the dialog rules, the feedback discipline of 語文.
- **Kept from math-champion:** the word 首頁 for its home, the three-column 學習本, the voice that talks to the student, the outcomes 對 and 錯 as their own colors.
- **Rejected — a door page:** one screen more before any work, for a family that may use one subject; the switch gives the same reach in the same number of taps.
- **Rejected — a drawer menu or a hamburger on desktop:** eight screens at most in a row; a menu would hide them.
- **Rejected — a switch that returns to the last screen visited:** unpredictable, and it defeats the browser's back.
- **Rejected — one voice for both subjects:** 語文 talks to a parent keeping a ledger, 數學 to a student playing toward a goal; merging them would flatten one.
- **Rejected — toasts and exclamation marks in 語文** (stage 1) and **a second accent anywhere** (stage 1; math-champion's admin-blue).

## Key Flows

### Flow 1 — Sign in where she meant to be, switch, sign out (S1, S2, S3, S5)

1. Tuesday, 21:40. 婉儀 opens an old bookmark, `/math/book`. Her session has expired; the app sends her to `/login?callbackURL=/math/book`.
2. She signs in with 電郵 and 密碼 — or 使用 Google 登入 where the deployment offers it — and is back on 學習本: the bar reads 學習本, the switch shows 數學 filled, the row marks 學習本, the corner shows her address.
3. She remembers the week's 生字詞. She taps 語文 in the switch: `/list`, 語文 filled, the row 字庫 · 列印練習紙 · 批改 with 字庫 marked. The tab reads 字庫 | Exam Champion.
4. She pastes the week's block under 小三 (ux-shengzi-list, Flow 1).
5. **Climax:** Done, she taps 登出 — at the same place it stood on 學習本. One bar, one corner, on both subjects.

Failure: 登出 is refused → 儲存失敗，請再試一次 beside the button; she is still signed in and tries again. Failure: she signs in with a different account → that account's List (ux-users, Flow 2).

### Flow 2 — Monday on the phone: print, Tuesday: mark (S4, S8)

1. On her phone 婉儀 opens `/list`. The bar is two rows: 字庫 and her corner, then the switch beside the row.
2. She taps 列印練習紙 in the row; the picker, the Batch, 生成練習紙. On the preview she prints: the paper is the Sheet alone, and the tab stays the ASCII Exam Champion.
3. Tuesday, at the kitchen table, she taps 批改 in the row — one tap from whichever 語文 screen she is on — and the Sheet she printed is listed 待批改. She marks it (ux-marking-loop, Flow 1).
4. **Climax:** The week's loop ran end to end from one row that never moved; on paper none of the shell appeared.

Failure: a link to a Sheet that is not hers → 找不到這份練習紙 inside the shell, the row above it.

### Flow 3 — 朗朗's first time in 數學 (S4, S9)

1. Monday, 16:30. 朗朗 opens the family's bookmark and taps 數學 in the switch: `/math`. The bar reads 數學; the row is 首頁 · 題庫 · 學習本 · 列印練習 · 設定.
2. No grade is set, so the recommendation section is the dashed card 先去設定年級. He taps 前往設定, picks 小學 P3, and reads under each control only what it does for him — 連續 3 次正確即標記「消滅」 — and in the read-only row 判分方式：自己報 對 / 錯.
3. He taps 儲存設定: 已儲存設定 in `{colors.success-text}`. He taps 首頁 in the row; recommendations are there now.
4. He wants more questions and taps 題庫 in the row — now, with the Study Book empty, and just the same later when it is full.
5. **Climax:** Every screen he needs is named in one row that never changes, and nothing he has read told him about transactions or requirement numbers.

Failure: the save is refused → the error sentence in `{colors.danger}` in the card, his choices kept (as built).

### Flow 4 — Grade Saturday's sheet (S4, S6)

1. Saturday, 朗朗 ticked four questions in 學習本 and made a 列印練習; the app jumped to the detail and he printed the 訂正單, whose header reads Exam Champion.
2. Monday, 21:00. 婉儀 opens `/math` and taps 列印練習 in the row: the list, one card 進行中 with 已批改 0 / 4, in the warning pair.
3. She opens it and grades 對 and 錯 (as built); the card becomes ✓ 已完成 in the success pair, its buttons `{colors.correct}` and `{colors.wrong}`.
4. **Climax:** The place where a parent grades is a standing destination, not a page the app happens to jump to once.

Failure: she is signed out → `/login?callbackURL=/math/print` → back to the list. Failure: a link to a session that is not hers → 找不到這一頁, inside the shell.

### Flow 5 — The admin and the non-admin (S6, S10)

1. The owner, an admin, signs in and wants a tag. In the corner, beside 登出, she taps 題庫管理後台: the bar reads 題庫管理後台, neither subject is filled, the tables are at `{spacing.wide-max}`, and every button is `{colors.primary}`.
2. She adds the tag and taps 數學 in the switch: `/math`.
3. 婉儀, not an admin, hears of the address and types it: the 無權限 card, 題庫管理後台僅限網站管理員使用。, with the switch above it. She taps 數學 and is on the home.
4. **Climax:** The back office is invisible to every student and one tap for the admin.

Failure: the admin's session ends on `/admin` → `/login?callbackURL=/admin` → back to the tables.

## Contract for the implementer

- `AppHeader` (`src/app/_components/app-header.tsx`) becomes the page shell and is rendered by every signed-in screen; the hand-rolled headers of the 數學 screens and of `/admin` are removed in its favor.
- `src/app/not-found.tsx` (a server component: the shell with a session, the bare card without) and `src/app/error.tsx` (a client component: the bare card) replace the framework's English defaults.
- The exact strings and colors that change, screen by screen, are the fix list in `ux-app-shell.md`.
- On the owner's acceptance, each of the five earlier spine pairs gets one line pointing here for what Foundation, above, lists as superseded.
- Out of scope, named so nobody looks for it here: the components and states inside the 數學 screens (the Traffic Lights' text alternative and contrast, the recommendation card, the goal hero, the agent pane, the admin tables) are as built until a 數學 spine writes them.
