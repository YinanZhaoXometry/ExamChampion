---
title: "Experience — The List (epic-shengzi-list)"
ticket: "docs/initiative-exam-champion-stage-1/tickets/epic-shengzi-list/epic-shengzi-list.md"
status: final
created: "2026-11-26"
updated: "2026-11-26"
---

# Exam Champion — The List (字庫) Experience Spine

> One screen, zh-Hant only: enter 生字詞, see them grouped by 年級 with each one's state, fix mistakes. Paired with `DESIGN.md`; `{path.to.token}` references below resolve against its frontmatter. Pattern source: math-champion (page shell, table skeleton, modal forms, feedback patterns).

## Foundation

Responsive web, desktop-first, phone-usable. The screen lives at `/list`. The owner (a parent in Hong Kong) works at a desk and checks the list on a phone. No UI system — no shadcn, no component library. The surface is hand-rolled Tailwind utility classes specified by `DESIGN.md`; at one screen and a few dialogs, a library would cost more than it saves. math-champion is the cited pattern source: the header-bar shell is its bank-page shell, the loading state is its table skeleton, the dialogs are its modal forms, and the feedback discipline (inline errors, refresh on success, no toasts) is its feedback pattern — minus its second accent. zh-Hant only. Print and sheet compile belong to epic-sheet-print and are out of scope here. [ASSUMPTION: the two entry buttons sit at the right end of the header bar, following the bank-page shell; placement is not stated in the memlog]

Superseded in part by `docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/EXPERIENCE.md` (phase 7, 2026-12-01): the header bar row of Information Architecture (the 字庫 keeps its name and its two entry buttons; ✅ 批改 and 🖨️ 列印 are the subject nav's) and the phone rule for the bar (the shell's own two-row layout replaces it). Everything else here stands.

## Information Architecture

| Element | Reached from | Purpose |
|---|---|---|
| Header bar | App root | Page title 字庫; entry buttons ＋ 新增生字詞 and 📋 批量貼上 |
| Filter row | Below header | 年級 pills (全部 + 小一…小六) and 狀態 pills (全部 / 未會 / 已會) |
| Grade sections ×6 | Filter row | 小一 → 小六 in school order; each header: grade chip + count 共 N 個 |
| Row | Grade section | 生字詞, state badge (未會 / 已會), edit and remove actions |

- One screen total; dialogs are its only chrome and never stack.
- All six sections render in school order even when empty. With a 年級 filter active, only that section shows.
- Filters write URL searchParams: back, refresh, and a shared link all restore the exact view.

## Voice and Tone

Plain Traditional Chinese, terse, zero ceremony. Emoji prefixes on the two page-level buttons (＋ 新增生字詞; 📋 批量貼上 — [ASSUMPTION: only ＋ is given by the run; 📋 chosen for paste]); dialog buttons stay plain. Counts are digits + 個. The owner is the only user, so no politeness padding.

| Do | Don't |
|---|---|
| ＋ 新增生字詞 | Add word |
| 共 14 個 | 共有十四個生字詞 |
| 新增 12 個，略過重複 2 個 | 成功！已新增 12 個生字詞 🎉 |
| 確定刪除？ | 警告：此操作無法復原！ |
| 未會 | 尚未學會 |
| 錄入中… / 處理中… | A spinner with no label |

## Component Patterns

Behavioral. Visual specs live in `DESIGN.md`, section Components.

| Component | Use | Behavioral rules |
|---|---|---|
| 單個錄入 dialog | ＋ 新增生字詞 | The dialog is titled 單個錄入; edit reuses that title. 生字詞 text input + 年級 select (小一…小六). 儲存 submits; secondary action dismisses. Pending: button reads 錄入中…. On failure, inline `{colors.danger}` text beside the button; everything typed is retained. On success the dialog closes and the list refreshes in place. |
| 批量貼上 dialog | 📋 批量貼上 | Textarea; tokens split on newlines and spaces; empty lines ignored. One 年級 select applies to the whole block — a batch never spans grades. Live count 共 N 個 under the textarea updates as tokens parse. 儲存 shows 處理中…, then the server dedupes and the dialog swaps to the result line 新增 X 個，略過重複 Y 個. |
| Edit dialog | Row edit action | The 單個錄入 dialog, prefilled with the row's word and grade. Same pending, error, and refresh behavior. |
| Remove | Row remove action 刪除 | `window.confirm(確定刪除？)` → hard delete, no undo. The owner corrects a mistake by re-adding. |
| Grade section | List body | Fixed 小一→小六 order; header carries the grade chip and 共 N 個. [ASSUMPTION: section counts respect the active filter, showing the filtered total] |
| State badge | Every row | Read-only in this epic: only marking (epic-marking-loop) changes state after creation. No toggle exists on this screen. (Superseded in part in phase 11, 2026-12-06: the badge also shows 待複習 and 穩固, and a 已會 row offers 標回未會.) |
| Filter pills | Filter row | One active pill per group; a click updates the list and the URL together. |

## State Patterns

| State | Surface | Treatment |
|---|---|---|
| Whole-list empty | List body | Empty-state card: 尚未錄入生字詞, one body line, ＋ 新增生字詞. [ASSUMPTION: this string is not in the run's string list] |
| Grade section empty | Section body | Muted faint line inside the card: 暫無生字詞. [ASSUMPTION: same] |
| List loading | List body | Table skeleton rows in each grade card (math-champion pattern), resolving in place on data. |
| Submit pending | Dialogs | Button label swaps (錄入中… / 處理中…) and disables; no spinner overlay. |
| Error | Dialogs | Inline `{colors.danger}` text beside the button — e.g. 請輸入生字詞 / 儲存失敗，請再試一次. [ASSUMPTION: error copy is not in the run's string list] |
| Success | Dialog → list | Dialog closes (batch: after showing its result line with a 完成 action — [ASSUMPTION: presentation of the result line and its close action]) and `router.refresh()` re-renders the list. No toast, no animation. |

## Interaction Primitives

Pointer-and-touch first; no shortcuts, no command palette — the screen is one list.

- Pills filter in place: a click writes searchParams; browser back undoes it.
- Dialogs are true modals: role=dialog, focus held inside, 取消 or Esc dismisses without saving, focus returns to the trigger on close. [ASSUMPTION: dismiss behaviors and focus return are not specified beyond the overlay markup]
- Delete is the only destructive act and always passes through the confirm; nothing else asks.
- Nothing auto-saves: every change is an explicit 儲存 or a confirmed delete.

## Accessibility Floor

- Dialog markup per the math-champion manual-entry pattern: role=dialog + aria-modal on the panel, scrim as a sibling element.
- Every input wrapped in its `<label>`; the 年級 select's options read 小一…小六.
- The batch count and result line (共 N 個, 新增 X 個，略過重複 Y 個) announce via aria-live=polite.
- Visible focus on pills, buttons, inputs, and row actions; the keyboard path (tab to a pill, Enter to filter) works even though pointer is primary.

## Key Flows

### Flow 1 — Paste the week's block (Monday evening)

1. The owner has the week's word list as text on the clipboard. They open /list after dinner and click 📋 批量貼上.
2. They pick 小三 in the 年級 select and paste the block into the textarea; the count beneath ticks up to 共 14 個 as the tokens parse.
3. They click 儲存; the button reads 處理中…. The server dedupes against what is already there — two of the block's tokens duplicate words entered last week.
4. The dialog swaps to 新增 12 個，略過重複 2 個; behind it the list has already refreshed and 小三's header shows the new count.
5. **Climax:** They click 完成, and the 小三 section is sitting there fully populated, every new row badge 未會. The week's setup took one paste — no per-word forms, no duplicates to hunt down.

Failure: the submit fails → an inline `{colors.danger}` line beside the button, textarea intact. Retrying the same paste is safe: dedupe absorbs whatever already landed.

### Flow 2 — Friday check of what is still 未會, with a correction

1. Friday evening, on the phone: the owner opens /list and taps 未會 in the 狀態 pill group. The list collapses to just the 未會 rows; each grade header shows how many are left.
2. They spot a typo — a word was entered with the wrong character. They tap its edit action; the 單個錄入 dialog opens prefilled. They fix the word, tap 儲存, and the row updates in place.
3. One row should not exist at all — the same word entered twice under a variant spelling. They tap 刪除, 確定刪除？ appears, they confirm. The row disappears. No undo, and none needed: re-adding takes seconds if the confirm was wrong.
4. **Climax:** The 未會 view now shows exactly the weekend's real debt, section by section — and because the filter lives in the URL, the view survives a refresh and can be kept for next Friday.

## Responsive & Platform

Triggered by the memlog assumption that the owner checks the list on a phone but works at a desk.

| Breakpoint | Behavior |
|---|---|
| ≥ md (768px+) | Full layout: header bar, inline pill rows, section cards, row actions at the row end. |
| < md (phone) | Single column; pill groups wrap; the two entry buttons go full-width; rows collapse to two lines — 生字詞 + badge on the first, edit/remove on the second. [ASSUMPTION: phone row collapse is not specified in the memlog] |

The phone is for reading and fixing, not bulk entry — though 批量貼上 works there too, since paste is a platform gesture. No native app, no install: the deployed site is the product.
