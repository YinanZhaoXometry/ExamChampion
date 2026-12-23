---
title: "Design — Pick a Batch, print a Sheet (epic-sheet-print)"
ticket: "docs/initiative-exam-champion-stage-1/tickets/epic-sheet-print/epic-sheet-print.md"
status: final
created: "2026-11-27"
updated: "2026-11-27"
name: Exam Champion
description: "The print picker and the A4 practice sheet — the same identity system as ux-shengzi-list: slate neutrals, white cards, one indigo accent, Arial + system CJK, hand-rolled Tailwind utilities."
colors:
  # Identical to ux-shengzi-list (one design system across the app).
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
  success-bg: '#dcfce7'
  success-text: '#166534'
  danger: '#b91c1c'
  chip-grade-bg: '#dbeafe'
  chip-grade-text: '#1e40af'
  # Print-only: the 田字格 line color. Dark enough to survive printing.
  grid-line: '#94a3b8'
typography:
  # Screen text: Arial + system CJK (same as the list).
  # Sheet model character: system Kai — the closest handwriting model without
  # bundling a font. Swap to 自由香港楷書 if OQ-4 demands EDB glyph forms.
  # (Swapped in phase 16, 2026-12-23: the family is now "Free HK Kai" first,
  # this stack behind it — see Superseded, under Components.)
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
---

## Brand & Style

The print picker and the practice sheet share the list's identity wholesale: slate neutrals, white cards, one indigo accent, zh-Hant end to end, emoji iconography only (🖨️). The sheet itself is paper — black on white, no screen colors on it. There is no dark mode.

## Colors

- **Screen** — identical ramp to `ux-shengzi-list` (page `{colors.page}`, surface `{colors.surface}`, borders `{colors.border}`, dividers `{colors.divider}`, text `{colors.heading}`/`{colors.body}`/`{colors.muted}`, primary `{colors.primary}`, grade chips `{colors.chip-grade-bg}`/`{colors.chip-grade-text}`).
- **Print** — the sheet uses black text and `{colors.grid-line}` for the 田字格 lines only; nothing else is colored, so it survives grayscale printing.

## Typography

Screen roles match `ux-shengzi-list` (heading / micro-label / body). Two sheet-only roles:

- **sheet-model** — the model 生字詞 in the first grid box, set in system Kai (`{typography.sheet-model}`): the handwriting model a child copies. No font is bundled; if OQ-4 later demands EDB glyph forms, swap to 自由香港楷書.
- **sheet-pinyin** — the pinyin line, small Latin text (`{typography.sheet-pinyin}`) with tone marks.

## Layout & Spacing

Screen: one column, capped at `{spacing.content-max}` (max-w-4xl), Tailwind 4px rhythm. Print: `@page` A4 with 14mm margins; ten blocks per page in two columns × five rows; a block that does not fit flows to the next page.

## Elevation & Depth

Flat cards with shadow-sm on screen; the sheet is pure flat paper — no shadows print.

## Shapes

Cards and dialog panels `{rounded.2xl}`; buttons `{rounded.xl}`; chips and pills `{rounded.full}`. The 田字格 is a square box with straight corners — a writing grid, not a UI chip.

## Components

- **Page shell** — the shared header bar (字庫・列印; ＋ 新增生字詞 stays in the list, not here).
- **Checkbox row** — checkbox + 生字詞 (body-strong) + grade chip; whole row is the tap target.
- **Selection bar** — sticky footer: 已選 N 個（目標約 20）+ 生成練習紙 primary button, disabled at 0.
- **Print toolbar** — 返回字庫 secondary + 列印 primary, `print:hidden`.
- **Sheet block** — pinyin line (editable on the preview before printing), then a 田字格 row: first box holds the model 生字詞 in `{typography.sheet-model}`, the rest are empty.
- **田字格 grid box** — a square with a solid outer border and the dashed diagonal+center cross in `{colors.grid-line}`, sized in millimeters so A4 math is stable.
- **Superseded in part: the page shell (phase 7, 2026-12-01).** The header bar of every signed-in screen is now the page shell of `docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/DESIGN.md`: the screen's name, its own actions, the subject switch and the user corner over the subject nav, on 語文 and 數學 alike. Here that retires 返回字庫 from the picker's bar, and the preview wears the shell, print-hidden, above its own toolbar. Everything else in this file stands.
- **Superseded in part: the model character's font (phase 16, 2026-12-23).** OQ-4 is answered: the owner named 自由香港楷書 (Free HK Kai), and the model 生字詞 in the first box is set in it — `.kai-char` in `globals.css` — as WOFF2 slices under `public/fonts/free-hk-kai-v1.02/`, each `@font-face` carrying the `unicode-range` of its own code points, the system Kai of `{typography.sheet-model}` behind it for a character the font lacks. That retires the rule "Never load a CJK webfont" for this one font; the UI text still loads none. The credit CC BY 4.0 asks for sits on the preview, screen only.

## Do's and Don'ts

- Keep the sheet black-on-white with grid lines only; never print screen colors, badges, or buttons.
- Never load a CJK webfont; use system Kai for the model character. (Superseded in part in phase 16, 2026-12-23: the model character loads 自由香港楷書, in slices; the UI text still loads no webfont.)
- Never put anything child-facing on a screen; the sheet is the child's only surface, and it is paper.
