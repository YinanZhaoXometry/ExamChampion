---
title: "Experience — Pick a Batch, print a Sheet (epic-sheet-print)"
ticket: "docs/initiative-exam-champion-stage-1/tickets/epic-sheet-print/epic-sheet-print.md"
status: final
created: "2026-11-27"
updated: "2026-11-27"
---

# Exam Champion — Print Picker and Practice Sheet Experience Spine

> Two surfaces, zh-Hant only: pick the not-known 生字詞 into a batch, then print the compiled practice sheet. Visual identity and 田字格 specs: `DESIGN.md`. Paired screen conventions (shell, feedback, no toasts): `ux-shengzi-list/EXPERIENCE.md`.

## Foundation

Responsive web, desktop-first (printing happens from a desktop browser). Two screens: the picker at `/print`, the preview at `/print/[id]` where `[id]` is a saved print session. Print happens through the browser's print dialog — the preview page is the printable artifact (`@page` A4, 14mm margins, `print:hidden` toolbars). No UI system; hand-rolled Tailwind per `DESIGN.md`. zh-Hant only. The child never sees either screen (RULE-1) — the printed paper is the child's only surface.

Superseded in part by `docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/EXPERIENCE.md` (phase 7, 2026-12-01): the "reached from" of the picker (Header link 列印 in the list's header bar is now the subject nav) and of the preview (it wears the shell above its print toolbar). Everything else here stands.

## Information Architecture

| Element | Reached from | Purpose |
|---|---|---|
| Picker `/print` | Header link 列印 (added to the list's header bar) | Not-known 生字詞 as checkbox rows, grouped by 年級; selection bar; 生成練習紙 |
| Selection bar | Sticky at the picker's bottom | 已選 N 個（目標約 20）; 生成練習紙 primary, disabled at 0 |
| Preview `/print/[id]` | 生成練習紙 | Print toolbar (返回字庫, 列印, `print:hidden`) + the sheet: one block per 生字詞, ten per A4 page |

- Only 未會 rows appear on the picker (R4: pick any 生字詞 that is not known); a grade with none renders its empty state 已全部掌握.
- Superseded in part in phase 11 (2026-12-06): on a 默寫 Sheet the picker also shows the 已會 words due for review, as a 待複習 group above the 年級.
- Per-section 全選本組 selects that grade's rows; a clear-all link resets.
- A 生字詞 already on an open (unmarked) session still appears — batches may overlap; the owner decides.

## Voice and Tone

Plain Traditional Chinese, terse. 🖨️ prefix on the print entry; digits + 個 for counts. The sheet itself carries no UI words at all — only pinyin, characters, and the child's name line is not present (nothing that is not practice).

## Component Patterns

| Component | Use | Behavioral rules |
|---|---|---|
| Checkbox row | Picker body | Whole row toggles; selected rows keep indigo-tinted background; state survives scroll (client state, not URL — selection is ephemeral). |
| Selection bar | Picker footer | 已選 N 個（目標約 20）updates live; 生成練習紙 disabled at 0; on submit it creates the session server-side and navigates to the preview. |
| Sheet block | Preview | Pinyin line on top (editable input, per FR-5 the owner corrects before printing — the edit persists to the session item), then the 田字格 row: model 生字詞 in `{typography.sheet-model}` in box one, three empty boxes. |
| Print toolbar | Preview, `print:hidden` | 列印 calls `window.print()`; 返回字庫 navigates back. |

## State Patterns

| State | Surface | Treatment |
|---|---|---|
| Nothing to practise | Picker body | Empty-state card: 目前全部生字詞都已標記為已會 + link back to the list. |
| Selection empty | Selection bar | 生成練習紙 disabled; count reads 已選 0 個. |
| Grade empty | Picker section | 暫無未會的生字詞 faint line. |
| Saving the batch | Selection bar | Button reads 生成中… and disables. |
| Pinyin corrected | Preview | The edited pinyin persists to the session item immediately (server action per field blur); no toast. |

## Interaction Primitives

- Selection is client-side until 生成練習紙, which persists one print session (items snapshot text + grade + pinyin).
- The preview is addressable by URL; printing it again later re-prints the same sheet — that is a feature (a lost sheet is re-printable).
- No auto-navigation into print; the owner presses 列印.

## Accessibility Floor

- Checkbox rows: real `<input type="checkbox">` inside a `<label>` spanning the row.
- Selection count announces via aria-live=polite.
- Print toolbar buttons have visible focus; the sheet's pinyin inputs are labeled (aria-label 生字詞拼音 per block).

## Key Flows

### Flow 1 — Sunday evening, print the week's batch

1. The owner has marked Friday's sheet already, so the picker shows exactly what is still 未會 — say 34 rows across 小三 and 小四.
2. They tap 全選本組 on 小三 (20 rows) and clear the two they want to skip; the sticky bar reads 已選 18 個（目標約 20）.
3. They tap 生成練習紙 → the preview shows two A4 pages of blocks, pinyin already filled.
4. **Climax:** They tap 列印; two pages come out of the printer, 田字格 crisp, pinyin on top — no retyping, no formatting, no screen for the child.

Failure: the save fails → inline danger text in the selection bar; the selection is untouched; retry is safe (a failed save created no session).

## Responsive & Platform

Desktop-first: printing is a desktop act. On a phone the picker still works (rows go full-width, the selection bar stays sticky) — but 列印 from a phone is unusual; nothing breaks, it just opens the share/print sheet of the OS.

## State Persistence Note (contract for the implementer)

- A session is created by 生成練習紙 with a snapshot of the picked items (text, grade, pinyin). Editing pinyin updates the session item. The session does not change 生字詞 states — that is epic-marking-loop's act (RULE-3).
