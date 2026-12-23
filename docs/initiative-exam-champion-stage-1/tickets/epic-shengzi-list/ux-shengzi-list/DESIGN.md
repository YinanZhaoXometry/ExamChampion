---
title: "Design — The List (epic-shengzi-list)"
ticket: "docs/initiative-exam-champion-stage-1/tickets/epic-shengzi-list/epic-shengzi-list.md"
status: final
created: "2026-11-26"
updated: "2026-11-26"
name: Exam Champion
description: "The List (字庫) — a family's zh-Hant vocabulary ledger styled on math-champion's de-facto look: slate neutrals, white cards, one indigo accent, hand-rolled Tailwind utilities."
colors:
  # Slate neutral scale, inherited wholesale from math-champion.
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
  # The single accent. math-champion's second accent (#2563eb) is rejected.
  primary: '#4f46e5'
  primary-hover: '#4338ca'
  # 已會 state pair (emerald). Never used elsewhere.
  success-bg: '#dcfce7'
  success-text: '#166534'
  # Inline errors and the delete confirm only. 未會 never gets danger.
  danger: '#b91c1c'
  # 年級 chip pair.
  chip-grade-bg: '#dbeafe'
  chip-grade-text: '#1e40af'
typography:
  # Arial body; zh-Hant glyphs resolve through the platform's system CJK face
  # (PingFang TC, Microsoft JhengHei). No CJK webfont is ever loaded.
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
  # All other gaps and padding inherit Tailwind's 4px-base scale; no overrides.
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
    header-label: '{typography.micro-label}'
  empty-state-card:
    background: '{colors.surface}'
    border: '{colors.border}'
    radius: '{rounded.2xl}'
    title: '{typography.heading}'
    body: '{typography.body}'
  button-primary:
    background: '{colors.primary}'
    background-hover: '{colors.primary-hover}'
    text: '#ffffff'
    radius: '{rounded.xl}'
    font: '{typography.body}'
  button-secondary:
    background: '{colors.surface}'
    border: '{colors.border}'
    text: '{colors.body-strong}'
    radius: '{rounded.xl}'
  modal-overlay:
    # [ASSUMPTION: scrim value not decided in the run; slate-950 at 50%]
    scrim: 'rgba(15, 23, 42, 0.5)'
    panel-background: '{colors.surface}'
    panel-radius: '{rounded.2xl}'
  filter-pill:
    radius: '{rounded.full}'
    # [ASSUMPTION: active-pill styling derived from "primary is the only accent"; not stated in the memlog]
    active-background: '{colors.primary}'
    active-text: '#ffffff'
    inactive-background: '{colors.surface}'
    inactive-border: '{colors.border}'
    inactive-text: '{colors.body}'
  badge-known:
    background: '{colors.success-bg}'
    text: '{colors.success-text}'
    radius: '{rounded.full}'
  badge-pending:
    background: '{colors.divider}'
    text: '{colors.body}'
    radius: '{rounded.full}'
  chip-grade:
    background: '{colors.chip-grade-bg}'
    text: '{colors.chip-grade-text}'
    radius: '{rounded.full}'
---

## Brand & Style

The List (字庫) is a family utility: a ledger a parent maintains in minutes, not a product to admire. The posture is calm and tool-like — slate neutrals on a near-white page, generous white cards, exactly one accent doing all the pointing. The visual identity inherits math-champion's de-facto tokens wholesale (the run's cited pattern source), with one deliberate rejection: math-champion's second accent, admin-blue `#2563eb`, never appears here. The UI reads zh-Hant end to end; the Exam Champion wordmark stays Latin. Emoji are the only iconography (＋, 📋); no icon set beyond that. There is no dark mode to design for.

## Colors

- **Page (`{colors.page}`)** — the app background everything sits on.
- **Surface (`{colors.surface}`)** — header bar, grade cards, dialog panels, pills, inputs. White-on-near-white is the whole layering story.
- **Border (`{colors.border}`) / Divider (`{colors.divider}`)** — borders outline cards and controls; dividers are hairlines inside them (row separators). Divider doubles as the 未會 badge fill and skeleton-row fill.
- **Text ramp** — headings `{colors.heading}`; emphasized cells `{colors.body-strong}`; body `{colors.body}`; counts and hints `{colors.muted}`; empty-grade lines `{colors.faint}`; disabled controls `{colors.disabled}`.
- **Primary (`{colors.primary}`, hover `{colors.primary-hover}`)** — the single accent: primary buttons and active filter pills. Indigo means *this acts*. Nothing decorative gets it, and no second accent exists.
- **Success pair (`{colors.success-bg}` / `{colors.success-text}`)** — the 已會 badge and nothing else.
- **Danger (`{colors.danger}`)** — inline error text and the delete confirm only. 未會 is to-do, not failure, so danger never touches it.
- **Grade chip pair (`{colors.chip-grade-bg}` / `{colors.chip-grade-text}`)** — 年級 chips in section headers.
- **Contrast floor** — body text `{colors.body}` on white and both badge pairs hold WCAG AA contrast.

## Typography

Three roles, one family, zero webfonts:

- **heading** — font-extrabold (`{typography.heading}`) in `{colors.heading}`. Page title 字庫, grade-section titles, dialog titles.
- **micro-label** — text-xs font-bold (`{typography.micro-label}`) in `{colors.muted}`. Column headers, pill-group labels, section counts.
- **body** — text-sm (`{typography.body}`) in the body colors. Everything else: cells, inputs, buttons, pills, badges, dialogs.

Arial is the declared family; Chinese glyphs render through the platform's system CJK face. Loading a zh-Hant webfont is a rule violation, not a preference.

## Layout & Spacing

Desktop-first, one column, capped at `{spacing.content-max}` (max-w-4xl). Vertical rhythm comes from Tailwind's 4px-base scale, inherited unchanged — card padding, pill gaps, and row spacing all speak it.

## Elevation & Depth

Cards are flat: `{colors.border}` plus shadow-sm. Depth exists in exactly one place — the modal — where a scrim pushes the page back and the panel floats above it. Nothing else casts a shadow, and no shadow levels beyond sm exist.

## Shapes

Radii say "soft tool": cards and dialog panels `{rounded.2xl}`, buttons and inputs `{rounded.xl}`, and everything that labels a state or a choice — badges, chips, filter pills — `{rounded.full}`.

## Components

- **Page shell** — white header bar (`{components.page-shell}`) on the `{colors.page}` body: 字庫 in `{typography.heading}` at left, the two entry buttons at right (＋ 新增生字詞 primary, 📋 批量貼上 secondary).
- **List card** — one `{colors.surface}` card per 年級: `{colors.border}`, `{rounded.2xl}` (`{components.list-card}`), shadow-sm. Header row: grade chip + count in `{typography.micro-label}`; below it, rows of 生字詞 / state badge / row actions. Loading skeleton rows fill `{colors.divider}` [ASSUMPTION: skeleton fill not specified in the memlog; neutral divider chosen].
- **Empty-state card** — the list-card recipe (`{components.empty-state-card}`), content centered: heading, one body line, one primary button.
- **Buttons** — primary (`{components.button-primary}`): `{colors.primary}` fill, white `{typography.body}` text, `{rounded.xl}`, hover `{colors.primary-hover}`, disabled `{colors.disabled}` fill. Secondary (`{components.button-secondary}`): white, `{colors.border}`, `{colors.body-strong}` text.
- **Modal overlay** — `{colors.surface}` panel at `{rounded.2xl}` over the scrim (`{components.modal-overlay.scrim}`).
- **Filter pills** — `{rounded.full}` (`{components.filter-pill}`); active: `{colors.primary}` fill, white text; inactive: white, `{colors.border}`, `{colors.body}` text.
- **State badges** — 已會: `{colors.success-bg}`/`{colors.success-text}` (`{components.badge-known}`); 未會: `{colors.divider}`/`{colors.body}` (`{components.badge-pending}`), both `{rounded.full}`.
- **Grade chip** — `{colors.chip-grade-bg}`/`{colors.chip-grade-text}` (`{components.chip-grade}`), `{rounded.full}`, in every section header.
- **Superseded in part: the page shell (phase 7, 2026-12-01).** The header bar of every signed-in screen is now the page shell of `docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/DESIGN.md`: the screen's name, its own actions, the subject switch and the user corner over the subject nav, on 語文 and 數學 alike. Here that retires ✅ 批改 and 🖨️ 列印 from the 字庫's bar (the subject nav carries them) and settles the modal scrim at the value the code was built with, 40 percent (the token above says 50). Everything else in this file stands.
- **Superseded in part: the model character's font (phase 16, 2026-12-23).** Nothing on this screen: the 字庫 shows no model character. The rule that no CJK webfont is ever loaded (Foundation, above) now has one exception, written in `ux-sheet-print`'s DESIGN — 自由香港楷書 for the model character, in slices; the UI text of this screen still loads none.
