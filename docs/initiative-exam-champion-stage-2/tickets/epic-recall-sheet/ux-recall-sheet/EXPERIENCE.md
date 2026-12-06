---
title: "Experience — Write from memory: the recall Sheet (epic-recall-sheet)"
ticket: "docs/initiative-exam-champion-stage-2/tickets/epic-recall-sheet/epic-recall-sheet.md"
status: final
created: "2026-11-27"
updated: "2026-11-27"
---

# Exam Champion — Recall Sheet Experience Spine

> The recall kind of Sheet, zh-Hant only: choose the kind, check the prompts as the child will see them, print, mark as before. Visual identity: `DESIGN.md`. Picker, preview and marking conventions: stage 1's `ux-sheet-print/EXPERIENCE.md` and `ux-marking-loop/EXPERIENCE.md` under `docs/initiative-exam-champion-stage-1/tickets/`; this spine states only what changes.

## Foundation

Responsive web, desktop-first, as stage 1. The screens are the same four — the picker at `/print`, the preview at `/print/[id]`, the sessions list at `/marking`, the marking view at `/marking/[id]` — plus the 單個錄入 dialog on the List, which gains one field. The Sheet prints through the browser. No UI system; hand-rolled Tailwind per `DESIGN.md`. The child never sees a screen: the printed paper is the child's only surface, and on a recall Sheet it shows no character that an item asks for (RULE-4).

Superseded in part by `docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/EXPERIENCE.md` (phase 7, 2026-12-01): nothing in this file; the picker, the preview and the marking screens it shares with stage 1 wear the page shell (ux-sheet-print and ux-marking-loop say what retired there). Everything else here stands.

## Information Architecture

| Element | Reached from | Purpose |
|---|---|---|
| 練習種類 switch | Picker, above the 年級 sections | 抄寫 or 默寫; default 抄寫 |
| Recall preview | 生成練習紙 with 默寫 chosen | Each 生字詞 as the child will see it: pinyin, hint, empty grids; flags for prompts to fix |
| Hint input | Recall preview, per block | Type or change the hint; saved to the 生字詞 on blur |
| 提示 field | 單個錄入 dialog, List | Give or change a hint away from the Sheet |
| Kind chip | Sessions list row; marking view header | 抄寫 or 默寫 |

- The kind is chosen once per Sheet and stored on it; a Sheet cannot change kind afterwards.
- Sheets made before this stage read as 抄寫.
- Only 未會 rows appear on the picker, whichever kind is chosen. (Superseded in part in phase 11, 2026-12-06: a 默寫 Sheet also takes the 已會 words due for review — stage-2 OQ-10.)

## Voice and Tone

Plain Traditional Chinese, terse. The two kinds are 抄寫 and 默寫. The hint is 提示. The sheet itself carries only pinyin, hints and grids — no instructions, no name line.

| Do | Don't |
|---|---|
| 練習種類 | 請選擇練習紙類型 |
| 抄寫 · 有範字可照著寫 | Copy mode |
| 默寫 · 只有拼音和提示，憑記憶寫 | Recall |
| 單字未有提示 | 警告：這個生字沒有提示！ |
| 印出來會是：□校 | Hidden characters: 1 |

## Component Patterns

Behavioral. Visual specs in `DESIGN.md`, section Components.

| Component | Use | Behavioral rules |
|---|---|---|
| 練習種類 switch | Picker | Two radio options in one group; 抄寫 selected on load. Switching changes nothing until 生成練習紙, which stores the kind with the Sheet. |
| Recall block | Preview | Pinyin input on top (editable, saved to the Sheet item on blur — as on a copy Sheet). Hint input under it: shows the 生字詞's stored hint; on blur the hint is saved to the 生字詞, so every later Sheet carries it. Under the hint, a screen-only line 印出來會是：… when the printed form differs from the typed text. Then four empty 田字格. On paper the pinyin and the saved hint are static text in their printed form: neither input prints, because a browser prints an input's raw value, and while a save is pending or was refused the paper still shows the saved hint. The block's corner shows the 生字詞 itself in faint text, on screen only, so the user knows which character a prompt is for. |
| Prompt flag | Preview, `print:hidden` | 單字未有提示 on a block whose 生字詞 is one character and has no hint. 提示遮掉後沒有字 when the printed hint is nothing but □. 未有拼音，請加提示 when the pinyin line would show nothing or a blank — pinyin-pro has no reading for the character and passes it through. Each clears as soon as what it flags is fixed. All sit in a corner of the pinyin line, so they never move the block; in the reading order they follow the hint input. |
| 提示 field | 單個錄入 dialog | Optional; empty means no hint; up to 20 characters. 儲存 saves it with the 生字詞's text and 年級. |
| Kind chip | Sessions list; marking view | Read-only: 抄寫 or 默寫. Marking itself is unchanged. |

## State Patterns

| State | Surface | Treatment |
|---|---|---|
| Kind not chosen | Picker | 抄寫 selected by default; 生成練習紙 always has a kind. |
| Single character, no hint | Recall block | Amber flag 單字未有提示. Printing is not blocked: a word's pinyin is usually enough, and the user decides. |
| Hint prints with blanks | Recall block | Line 印出來會是：□校 under the input. |
| Hint prints nothing but blanks | Recall block | Red flag 提示遮掉後沒有字; the user rewrites the hint. |
| Pinyin is not a reading | Recall block | Amber flag 未有拼音，請加提示: pinyin-pro could not read the 生字詞, so the pinyin line is empty or holds a blank. The user adds a hint, or types a reading. |
| Hint unsaved | Hint input | Faint 未儲存——離開欄位即自動儲存, as the pinyin input. |
| Hint save failed | Hint input | Inline 儲存失敗，請再試一次 in `{colors.danger}`; the typed text stays. |

## Interaction Primitives

- Pointer and touch; no shortcuts.
- The kind is client state until 生成練習紙 persists it.
- Nothing auto-prints; 列印 stays the owner's press.
- A hint is typed, never chosen from a list: the app offers no hints of its own.

## Accessibility Floor

- 練習種類 is a real `<fieldset>` with a `<legend>`; each option a `<input type="radio">` inside its `<label>`.
- The pinyin and hint inputs are labeled (aria-label 生字詞拼音, 生字詞提示 per block).
- Flags are text, not color alone, and sit in the reading order right after the hint input.
- Focus stays visible on the switch, the inputs and 列印.

## Key Flows

### Flow 1 — Wednesday evening, a Sheet with nothing to copy

1. The owner opens /print. The 練習種類 switch reads 抄寫; they tap 默寫, then 全選本組 on 小三 — 18 rows.
2. They tap 生成練習紙. The preview shows two pages of blocks: pinyin above four empty grids, and under some pinyin a hint.
3. Three blocks carry the amber flag 單字未有提示 — 學, 友 and 誼 each stand
   alone on the Sheet. On 學 the owner types 學校; under the input appears
   印出來會是：□校. On 友 they type 朋友 → 朋□. On 誼 they type 友誼 → □□,
   which turns the flag red, so they change it to 情□深厚.
4. **Climax:** They tap 列印. The paper gives pinyin and hints and not one character the child has to write — the child writes from memory for the first time, and the owner marks the Sheet exactly as on Friday.

Failure: a hint fails to save → inline 儲存失敗，請再試一次 under the input, text intact; printing before the retry prints the previous hint.

## Sheet contract for the implementer

- A Sheet has one kind, `copy` or `recall`, stored when it is created. Existing Sheets are `copy`.
- A hint is stored on the 生字詞 (`hint`, empty by default) and snapshotted nowhere: the preview reads the 生字詞's hint and the hint input writes it back.
- The printed form of a hint replaces every character that any 生字詞 on that Sheet contains with □ (RULE-4). A recall block never renders the 生字詞's text on paper: the hint input, the flags, the printed-form note and the reference label are all screen-only, and the printed hint is a static text.
