---
title: "Design — Mark the Sheet (epic-marking-loop)"
ticket: "docs/initiative-exam-champion-stage-1/tickets/epic-marking-loop/epic-marking-loop.md"
status: final
created: "2026-11-27"
updated: "2026-11-27"
name: Exam Champion
description: "The marking screens — the same identity system as ux-shengzi-list and ux-sheet-print: slate neutrals, white cards, one indigo accent, danger only for 未會 taps, Arial + system CJK."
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
  danger-bg: '#fef2f2'
  chip-grade-bg: '#dbeafe'
  chip-grade-text: '#1e40af'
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
  toggle-tapped:
    background: '{colors.danger-bg}'
    text: '{colors.danger}'
  toggle-idle:
    background: '{colors.surface}'
    text: '{colors.body}'
  chip-grade:
    background: '{colors.chip-grade-bg}'
    text: '{colors.chip-grade-text}'
    radius: '{rounded.full}'
  badge-known:
    background: '{colors.success-bg}'
    text: '{colors.success-text}'
    radius: '{rounded.full}'
  button-primary:
    background: '{colors.primary}'
    background-hover: '{colors.primary-hover}'
    text: '#ffffff'
    radius: '{rounded.xl}'
---

## Brand & Style

The marking screens are the list's identity unchanged: calm ledger tones, white cards, indigo only on the confirm action. Danger appears exactly once in the flow — the row the owner taps as still not known — because a wrong answer is the one thing worth seeing. zh-Hant end to end; no dark mode; emoji iconography only (✅ on the confirm).

## Colors

- Screen ramp identical to `ux-shengzi-list`.
- **Tapped row (`{colors.danger-bg}` / `{colors.danger}`)** — the owner's marking gesture: this 生字詞 still fails. Danger here is semantic (the child got it wrong), unlike the list where 未會 stays neutral.
- **Known badge (`{colors.success-bg}` / `{colors.success-text}`)** — appears after 完成批改 for the items the child got right.

## Typography

Screen roles match `ux-shengzi-list`. No print roles — this epic never prints.

## Layout & Spacing

One column, `{spacing.content-max}`, Tailwind rhythm. The 完成批改 bar is sticky at the viewport bottom on the marking view.

## Elevation & Depth

Flat cards, shadow-sm; the sticky bar gets a top border, not a shadow.

## Shapes

Cards `{rounded.2xl}`, buttons `{rounded.xl}`, chips and badges `{rounded.full}`.

## Components

- **Session card** — date, grade chip, 共 N 個, status badge (待批改 / 已批改); the card links to the marking view.
- **Item row (marking view)** — checkbox-style tap: idle (white, body text) → tapped (danger-tinted, 生字詞 bold danger, suffix 仍未會). Tap again to untap.
- **Marking bar** — sticky footer: 已標記未會 N 個 + ✅ 完成批改 primary (confirm dialog: 完成後其餘 N2 個將標記為已會，確定？).
- **Result badge** — after marking: 已會 badges on the rows the child got right.
- **Superseded in part: the page shell (phase 7, 2026-12-01).** The header bar of every signed-in screen is now the page shell of `docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/DESIGN.md`: the screen's name, its own actions, the subject switch and the user corner over the subject nav, on 語文 and 數學 alike. Here that retires 返回字庫 from the sessions list's bar and 返回批改列表 from the marking view's; the view keeps its 抄寫 / 默寫 chip beside the name. Everything else in this file stands.

## Do's and Don'ts

- Danger only for tapped (wrong) rows; never for idle or known rows.
- The confirm dialog before 完成批改 is mandatory — flipping states is RULE-3's irreversible-feeling act even though re-marking a sheet can repair it.
- No batch edit of states outside a marking session.
