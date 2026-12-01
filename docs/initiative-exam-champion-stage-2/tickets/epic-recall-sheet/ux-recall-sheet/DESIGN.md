---
title: "Design — Write from memory: the recall Sheet (epic-recall-sheet)"
ticket: "docs/initiative-exam-champion-stage-2/tickets/epic-recall-sheet/epic-recall-sheet.md"
status: final
created: "2026-11-27"
updated: "2026-11-27"
name: Exam Champion
description: "The recall kind of Sheet and the screens that make it — the identity system of ux-shengzi-list and ux-sheet-print unchanged, plus one amber for prompts to look at before printing."
colors:
  # Identical to ux-sheet-print (one design system across the app), plus the
  # three marked "new in this run".
  page: '#f6f7fb'
  surface: '#ffffff'
  border: '#e2e8f0'
  divider: '#f1f5f9'
  heading: '#1e293b'
  body: '#475569'
  body-strong: '#334155'
  muted: '#64748b'
  faint: '#94a3b8'
  disabled: '#cbd5e1'
  primary: '#4f46e5'
  primary-hover: '#4338ca'
  primary-soft: '#eef2ff'
  success-bg: '#dcfce7'
  success-text: '#166534'
  danger: '#b91c1c'
  danger-bg: '#fef2f2'
  # New in this run: the amber that marks a prompt to look at before printing.
  warning-bg: '#fef3c7'
  warning-text: '#92400e'
  chip-grade-bg: '#dbeafe'
  chip-grade-text: '#1e40af'
  grid-line: '#94a3b8'
typography:
  heading:
    fontFamily: 'Arial, sans-serif'
    fontWeight: '800'
  micro-label:
    fontFamily: 'Arial, sans-serif'
    fontSize: '0.75rem'
    fontWeight: '700'
  body:
    fontFamily: 'Arial, sans-serif'
    fontSize: '0.875rem'
  sheet-model:
    fontFamily: '"Kaiti TC", "BiauKai", "DFKai-SB", serif'
  sheet-pinyin:
    fontFamily: 'Arial, sans-serif'
    fontSize: '0.75rem'
  # New in this run: the hint line of a recall block — the words the child
  # reads to know which 生字詞 to write, so larger than the pinyin above it.
  sheet-hint:
    fontFamily: 'Arial, "PingFang TC", "Microsoft JhengHei", sans-serif'
    fontSize: '0.875rem'
    fontWeight: '600'
rounded:
  xl: '0.75rem'
  '2xl': '1rem'
  full: '9999px'
spacing:
  content-max: '896px'
components:
  page-shell:
    background: '{colors.page}'
    header-background: '{colors.surface}'
    header-border: '{colors.border}'
    title: '{typography.heading}'
  list-card:
    background: '{colors.surface}'
    border: '{colors.border}'
    radius: '{rounded.2xl}'
  checkbox-row:
    text: '{colors.body}'
  button-primary:
    background: '{colors.primary}'
    background-hover: '{colors.primary-hover}'
    text: '#ffffff'
    radius: '{rounded.xl}'
  button-secondary:
    background: '{colors.surface}'
    border: '{colors.border}'
    text: '{colors.body-strong}'
    radius: '{rounded.xl}'
  chip-grade:
    background: '{colors.chip-grade-bg}'
    text: '{colors.chip-grade-text}'
    radius: '{rounded.full}'
  sheet-block:
    background: '#ffffff'
  grid-box:
    border: '{colors.grid-line}'
    cross: '{colors.grid-line}'
  # New in this run.
  kind-switch:
    background: '{colors.surface}'
    border: '{colors.border}'
    radius: '{rounded.xl}'
  kind-option:
    text: '{colors.body-strong}'
  kind-option-selected:
    background: '{colors.primary}'
    text: '#ffffff'
    radius: '{rounded.xl}'
  recall-block:
    background: '#ffffff'
  prompt-flag:
    background: '{colors.warning-bg}'
    text: '{colors.warning-text}'
    radius: '{rounded.full}'
  prompt-flag-blocked:
    background: '{colors.danger-bg}'
    text: '{colors.danger}'
    radius: '{rounded.full}'
  chip-kind:
    background: '{colors.primary-soft}'
    text: '{colors.primary}'
    radius: '{rounded.full}'
---

## Brand & Style

The recall Sheet changes what the paper asks of the child, not how anything looks. The picker, the preview and the marking screens keep the list's identity wholesale: slate neutrals, white cards, one indigo accent, zh-Hant end to end. The sheet is still paper — black on white. One color is added, amber, and it means one thing: a prompt to look at before printing. It never prints. There is no dark mode.

## Colors

- **Screen** — identical ramp to `ux-sheet-print` (`{colors.page}`, `{colors.surface}`, borders `{colors.border}`, text `{colors.heading}`/`{colors.body}`/`{colors.muted}`, primary `{colors.primary}`, grade chips `{colors.chip-grade-bg}`/`{colors.chip-grade-text}`).
- **Warning (new)** — `{colors.warning-bg}` / `{colors.warning-text}` for the flag 單字未有提示 on the preview. Screen only.
- **Danger** — `{colors.danger-bg}` / `{colors.danger}` for the flag 提示遮掉後沒有字 and for a failed hint save, as everywhere else.
- **Kind chip (new)** — `{colors.primary-soft}` / `{colors.primary}`: 抄寫 or 默寫 on a session row and on the marking view.
- **Print** — the sheet uses black text and `{colors.grid-line}` for the 田字格 lines only.

## Typography

Screen roles match `ux-sheet-print`. Three sheet roles:

- **sheet-pinyin** — the pinyin line, small Latin text with tone marks; on a recall Sheet it is a prompt, not a label.
- **sheet-hint (new)** — the hint line in `{typography.sheet-hint}`: body size, semibold, system CJK. A hidden character prints as the blank □ in the same style.
- **sheet-model** — unchanged, and absent from a recall Sheet: there is no model to copy.

## Layout & Spacing

Screen: one column capped at `{spacing.content-max}`, as before. Print: `@page` A4, 14mm margins, ten blocks per page in two columns × five rows. A recall block is a copy block's pinyin line and 田字格 row with one hint line between; the hint line is reserved even when the hint is empty, so every recall block on a Sheet has one height and ten still fit a page (amended 2026-11-27 while building: the first wording had the two heights equal).

## Elevation & Depth

Flat cards with shadow-sm on screen; the sheet is flat paper.

## Shapes

Unchanged: cards `{rounded.2xl}`, buttons `{rounded.xl}`, chips `{rounded.full}`, straight-cornered 田字格.

## Components

- **Kind switch** — a card (`{components.kind-switch}`) titled 練習種類 with two options side by side; the chosen one fills `{colors.primary}` with white text (`{components.kind-option-selected}`), the other is plain text (`{components.kind-option}`). One line of explanation under each option in `{colors.muted}`.
- **Recall block** — pinyin line and hint line (`{typography.sheet-hint}` for the hint): inputs on screen, the hint one empty when the 生字詞 has no hint; on paper static text in the printed form, for the pinyin as for the saved hint. Neither input ever prints, because a browser prints an input's raw value. Then four empty 田字格. No model character anywhere.
- **Reference label** — the 生字詞 in `{colors.faint}` at the block's corner, `print:hidden`: for the user only, so they know which character a prompt is for.
- **Prompt flag** — a small pill on the preview, `print:hidden`: `{components.prompt-flag}` for 單字未有提示 and 未有拼音，請加提示, `{components.prompt-flag-blocked}` for 提示遮掉後沒有字.
- **Printed-form line** — under the hint input, `print:hidden`, `{colors.muted}` micro text: 印出來會是：□校.
- **Kind chip** — `{components.chip-kind}`, 抄寫 or 默寫, on a session row and in the marking view's header.
- **提示 field** — the third field of the 單個錄入 dialog, under 年級: a text input, optional, placeholder 例如：學校.
- **Superseded in part: the page shell (phase 7, 2026-12-01).** The header bar of every signed-in screen is now the page shell of `docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/DESIGN.md`: the screen's name, its own actions, the subject switch and the user corner over the subject nav, on 語文 and 數學 alike. Here it changes no component; the four screens this spine shares with stage 1 wear it (ux-shengzi-list, ux-sheet-print and ux-marking-loop say what retired there). Everything else in this file stands.

## Do's and Don'ts

- Never print a model character, a flag, a chip, the reference label or the printed-form line on a recall Sheet; on paper a hint is the computed text, never the input.
- Amber means "look at this before printing" and nothing else.
- Keep the copy Sheet exactly as `ux-sheet-print` specifies it.
