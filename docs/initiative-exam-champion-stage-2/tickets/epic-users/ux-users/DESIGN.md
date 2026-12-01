---
title: "Design — Sign in: every user a List of their own (epic-users)"
ticket: "docs/initiative-exam-champion-stage-2/tickets/epic-users/epic-users.md"
status: final
created: "2026-11-27"
updated: "2026-11-27"
name: Exam Champion
description: "The sign-in page and the user corner — the identity system of stage 1 unchanged; one plain form card where a parent signs in or signs up."
colors:
  # Identical to ux-recall-sheet (one design system across the app).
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
rounded:
  lg: '0.5rem'
  xl: '0.75rem'
  '2xl': '1rem'
  full: '9999px'
spacing:
  content-max: '896px'
  auth-card-max: '448px'
components:
  page-shell:
    background: '{colors.page}'
    header-background: '{colors.surface}'
    header-border: '{colors.border}'
    title: '{typography.heading}'
  auth-card:
    background: '{colors.surface}'
    border: '{colors.border}'
    radius: '{rounded.2xl}'
  field-label:
    text: '{colors.body}'
    typography: '{typography.micro-label}'
  text-input:
    background: '{colors.surface}'
    border: '{colors.border}'
    text: '{colors.heading}'
    border-focus: '{colors.primary}'
    radius: '{rounded.lg}'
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
  button-quiet:
    background: transparent
    text: '{colors.muted}'
    text-hover: '{colors.heading}'
  form-error:
    text: '{colors.danger}'
  form-hint:
    text: '{colors.faint}'
  user-corner:
    text: '{colors.muted}'
    action: '{components.button-quiet}'
---

## Brand & Style

Signing in is a door, not a landing page. The sign-in screen is one white card on the page color with the same type, the same indigo button and the same plain Traditional Chinese as the List — nothing to welcome, explain or sell. Every other screen changes by one small addition only: the user's email and 登出 at the right end of the header. No dark mode.

## Colors

- **Screen** — the stage-1 ramp unchanged (`{colors.page}`, `{colors.surface}`, borders `{colors.border}`, text `{colors.heading}`/`{colors.body}`/`{colors.muted}`, primary `{colors.primary}`).
- **Form error** — `{colors.danger}` for an inline message under a field or above the button.
- **Form hint** — `{colors.faint}` for the one line under 密碼 on the 註冊 form.
- No new color in this run.

## Typography

The screen roles of stage 1 (`{typography.heading}` for the card title 登入 or 註冊, `{typography.micro-label}` for field labels, `{typography.body}` for input text and buttons). Email addresses render in the body face, not monospace: they are read, not copied.

## Layout & Spacing

- **Sign-in page** — the card is centered, capped at `{spacing.auth-card-max}`, with `{spacing.content-max}` left to the other screens. One column: title, fields, button, mode link.
- **User corner** — at the right end of every screen header, after the existing actions: the email in `{components.user-corner.text}`, then 登出.

## Elevation & Depth

The sign-in card carries the same border and shadow-sm as a List card. The user corner is flat.

## Shapes

Unchanged: cards `{rounded.2xl}`, buttons `{rounded.xl}`, inputs `{rounded.lg}` (the List dialog's input radius).

## Components

- **Auth card** — `{components.auth-card}`; title `{typography.heading}`; fields stacked with 16px between; the primary button full-width.
- **Text input** — `{components.text-input}`: a 1px border, 12px vertical padding, body text; the border turns `{colors.primary}` on focus. Type is `email` for 電郵 and `password` for 密碼.
- **Field group** — label above the input in `{components.field-label}`; an error line under the input in `{components.form-error}`; a hint line in `{components.form-hint}`.
- **Mode link** — a quiet text button under the form: 沒有帳號？註冊 / 已有帳號？登入.
- **User corner** — `{components.user-corner}`: the email, then a `{components.button-quiet}` 登出.
- **Superseded in part: the page shell (phase 7, 2026-12-01).** The header bar of every signed-in screen is now the page shell of `docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/DESIGN.md`: the screen's name, its own actions, the subject switch and the user corner over the subject nav, on 語文 and 數學 alike. The corner now shows the name Google sent, else the address, on every signed-in screen of both subjects, and for an admin carries 題庫管理後台; the Do-not "Do not restyle the List, the picker, the preview or the marking screens beyond the user corner" is answered by that spine's shell, and the sign-in card is unchanged. Everything else in this file stands.

## Do's and Don'ts

- Keep the sign-in page to one card; no hero, no illustration, no testimonial.
- Never show a password, or a reset or verify link the app cannot honor.
- Do not restyle the List, the picker, the preview or the marking screens beyond the user corner.
