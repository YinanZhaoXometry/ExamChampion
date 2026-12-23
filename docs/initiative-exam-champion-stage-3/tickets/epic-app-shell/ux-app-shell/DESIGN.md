---
title: "Design — The shell of the merged app: 語文 and 數學 under one roof"
sources:
  - ../../../../initiative-exam-champion-stage-1/tickets/epic-shengzi-list/ux-shengzi-list/DESIGN.md
  - ../../../../initiative-exam-champion-stage-1/tickets/epic-sheet-print/ux-sheet-print/DESIGN.md
  - ../../../../initiative-exam-champion-stage-1/tickets/epic-marking-loop/ux-marking-loop/DESIGN.md
  - ../../../../initiative-exam-champion-stage-2/tickets/epic-recall-sheet/ux-recall-sheet/DESIGN.md
  - ../../../../initiative-exam-champion-stage-2/tickets/epic-users/ux-users/DESIGN.md
  - ../../../../math-champion/product/prd-math-champion/prd-math-champion.md
  - ../../../../../.scratch/phase-6-merge-math-champion/epic-1-merge-math-champion/spec.md
status: final
created: "2026-12-01"
updated: "2026-12-01"
name: Exam Champion
description: "The shell every signed-in screen wears — one header bar, one subject switch, one nav row, one user corner — and the one token set of the merged app: the identity of stage 1 unchanged, plus the colors 數學 needs, named once."
colors:
  # The block of stage 1 and stage 2, unchanged: one design system across the app.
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
  # New in this run: the outcomes of 數學, as built and named once.
  correct: '#047857'
  correct-hover: '#059669'
  wrong: '#e11d48'
  wrong-hover: '#f43f5e'
  # The pressed state: a 對 or 錯 already marked that way, one step darker.
  correct-pressed: '#065f46'
  wrong-pressed: '#be123c'
  light-green: '#34d399'
  light-green-edge: '#10b981'
  light-red: '#fb7185'
  light-red-edge: '#f43f5e'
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
  # New in this run: a title inside the content, and the days left to an Exam Goal.
  subheading:
    fontFamily: 'Arial, sans-serif'
    fontSize: '1.25rem'
    fontWeight: '800'
  countdown:
    fontFamily: 'Arial, sans-serif'
    fontSize: '3.75rem'
    fontWeight: '800'
  # The Sheet's roles, from ux-recall-sheet, unchanged.
  sheet-model:
    fontFamily: '"Kaiti TC", "BiauKai", "DFKai-SB", serif'
  sheet-pinyin:
    fontFamily: 'Arial, sans-serif'
    fontSize: '0.75rem'
  sheet-hint:
    fontFamily: 'Arial, "PingFang TC", "Microsoft JhengHei", sans-serif'
    fontSize: '0.875rem'
    fontWeight: '600'
rounded:
  lg: '0.5rem'
  xl: '0.75rem'
  '2xl': '1rem'
  full: '9999px'
spacing:
  content-max: '896px'
  # New in this run: the width of the two multi-column screens.
  wide-max: '1280px'
  auth-card-max: '448px'
components:
  page-shell:
    background: '{colors.page}'
    header-background: '{colors.surface}'
    header-border: '{colors.border}'
    title: '{typography.heading}'
    content-max: '{spacing.content-max}'
    wide-max: '{spacing.wide-max}'
  subject-switch:
    current-background: '{colors.primary}'
    current-text: '#ffffff'
    other-background: '{colors.surface}'
    other-border: '{colors.border}'
    other-text: '{colors.body}'
    other-text-hover: '{colors.body-strong}'
    radius: '{rounded.full}'
  subject-nav:
    background: '{colors.surface}'
    border: '{colors.border}'
  nav-item:
    text: '{colors.muted}'
    text-hover: '{colors.heading}'
    radius: '{rounded.full}'
  nav-item-current:
    background: '{colors.primary-soft}'
    text: '{colors.primary}'
    radius: '{rounded.full}'
  header-action:
    text: '{colors.muted}'
    text-hover: '{colors.heading}'
  button-primary:
    background: '{colors.primary}'
    background-hover: '{colors.primary-hover}'
    text: '#ffffff'
    radius: '{rounded.xl}'
  button-quiet:
    background: transparent
    text: '{colors.muted}'
    text-hover: '{colors.heading}'
  user-corner:
    text: '{colors.muted}'
    action: '{components.button-quiet}'
    error: '{colors.danger}'
  not-found-card:
    background: '{colors.surface}'
    border: '{colors.border}'
    radius: '{rounded.2xl}'
    title: '{typography.heading}'
    body: '{typography.body}'
  modal-overlay:
    scrim: 'rgba(15, 23, 42, 0.4)'
    panel-background: '{colors.surface}'
    panel-radius: '{rounded.2xl}'
---

## Brand & Style

Exam Champion is one family tool with two subjects under one roof: 語文, the loop 字庫 → 列印練習紙 → 批改 that a parent drives, and 數學, the loop 題庫 → 學習本 → 練習 or 列印練習 → 批改 that a student drives under the parent. The merge asks nothing new of the identity. The posture stays stage 1's — calm and tool-like, slate neutrals on a near-white page, white cards, exactly one accent doing all the pointing — and what the two halves need is one *chrome*: the same bar, the same row and the same corner on every screen, whichever subject it belongs to.

The two subjects differ in whom they talk to. 語文 screens talk to the parent and keep the terse, ceremony-free voice of stage 1. 數學 screens talk to the student and keep theirs. The shell is the one part both read, so it is the plainest of all: two words for the subjects, the screens' own names, a name and 登出.

The UI reads zh-Hant end to end; the Exam Champion wordmark stays Latin and out of the UI — it lives in the tab title and on paper. Emoji are the only iconography. There is no dark mode.

Every call in this file was the coach's default of 2026-12-01, made on the fast path. The owner said "开始" on the report that offered them as a veto list, which the coach read as the go-ahead; `.memlog.md` has the quote and each call. A veto by number goes through an Update run on this pair.

## Colors

- **Screen** — `{colors.page}` under everything; `{colors.surface}` for the header bar, the subject nav, cards, dialog panels, pills and inputs; `{colors.border}` outlines them; `{colors.divider}` is the hairline inside them and the fill of an empty Traffic Light.
- **Text ramp** — headings `{colors.heading}`; emphasized cells `{colors.body-strong}`; body `{colors.body}`; nav items, counts and the corner in `{colors.muted}`; hints `{colors.faint}`; disabled controls `{colors.disabled}`.
- **Primary (`{colors.primary}`, hover `{colors.primary-hover}`)** — the single accent: primary buttons, the subject on screen, the active filter pill (a component of ux-shengzi-list). Indigo means *this acts* or *you are here*. math-champion's second accent, admin-blue `#2563eb`, is retired across the app: 題庫管理後台 (the 無權限 card, the 新增題目 dialog, the tag manager) and the active chips of the 題庫 take `{colors.primary}`, as ux-shengzi-list already rules.
- **Primary soft (`{colors.primary-soft}` with `{colors.primary}` text)** — the current item of the subject nav, the 抄寫 / 默寫 kind chip, the AI 推薦 chip and its topic chips on the 數學 home. A selected question card on 學習本 is told by a `{colors.primary}` border and ring, as built.
- **Success pair (`{colors.success-bg}` / `{colors.success-text}`)** — 已會, 已消滅, ✓ 已完成, ✓ 已在學習本, and every line that says something was saved (已儲存設定, 已建立目標, 已刪除目標) in `{colors.success-text}` (it replaces `#16a34a` on 設定 and 目標管理).
- **Danger (`{colors.danger}` on `{colors.danger-bg}`)** — inline errors, the delete confirm, and the 刪除 button of 目標管理 (border `{colors.danger-bg}`, text `{colors.danger}`; they replace `#dc2626` on `#fecaca`). 未會 is to-do, not failure, so danger never touches it.
- **Warning pair (`{colors.warning-bg}` / `{colors.warning-text}`)** — what to look at before going on: a recall Sheet's amber flags, and on 數學 the badges 進行中 and 新收錄 (one amber; they replace `#fef9c3` / `#854d0e`).
- **Correct and wrong (`{colors.correct}`, `{colors.wrong}`)** — the 對 and 錯 buttons of 數學, white label on the fill. They are outcomes the student reports, not errors: `{colors.danger}` is for what went wrong with the app, `{colors.wrong}` for a red light. 對 sits at 5.5:1 with its label, one step darker than as built (`#059669`, 3.8:1, below AA); 錯 at 4.7:1 as built. A 對 or a 錯 already marked that way is one step darker still, `{colors.correct-pressed}` and `{colors.wrong-pressed}`, as built.
- **Traffic Lights** — a green light `{colors.light-green}` edged `{colors.light-green-edge}`; a red light `{colors.light-red}` edged `{colors.light-red-edge}`; one not yet answered `{colors.divider}` edged `{colors.border}`.
- **Grade chip pair (`{colors.chip-grade-bg}` / `{colors.chip-grade-text}`)** — 年級 chips in 語文 and grade tags in 數學. Topic tags stay `{colors.divider}` on `{colors.body}`.
- **Grid line (`{colors.grid-line}`)** — the 田字格 of the Sheet, dark enough to survive printing.
- **Contrast floor** — `{colors.body}`, `{colors.muted}`, `{colors.primary}` and `{colors.danger}` on white, white on `{colors.primary}`, `{colors.primary}` on `{colors.primary-soft}`, the success, warning and grade-chip pairs, and both outcome labels hold WCAG AA (4.5:1 and above). `{colors.faint}` does not (2.6:1) and stays on hints only.

## Typography

Five roles on screen, one family, zero webfonts; three on the Sheet:

- **heading** — `{typography.heading}`, text-lg: the screen's name in the header bar, dialog titles, and the `{components.not-found-card}` title. No screen sets an h1 of its own below the bar: a title inside the content is an h2 in `{typography.subheading}` (the 數學 home and 設定 lose their text-2xl h1 to the bar; the question title on 練習 takes the subheading the 學習本 detail already uses).
- **subheading** — `{typography.subheading}`, text-xl extrabold: a question's title, a section's title.
- **micro-label** — `{typography.micro-label}`: column headers, pill-group labels, section counts.
- **body** — `{typography.body}`: everything else, nav items and buttons included.
- **countdown** — `{typography.countdown}`, text-6xl extrabold with tabular digits: the days left to an Exam Goal on the 數學 home, in `{colors.primary}` (the one place the accent is decorative, as built).
- **sheet-model / sheet-pinyin / sheet-hint** — the Sheet's roles, as ux-recall-sheet and ux-sheet-print specify them.

**Tab title** — the screen's name, a space, a bar, a space, the wordmark: 字庫 | Exam Champion, 學習本 | Exam Champion, 題庫管理後台 | Exam Champion. One exception, kept from ux-sheet-print: the tab of the 語文 Sheet preview is the bare ASCII Exam Champion, because a browser may print the tab title and a Chinese word there could be a character the Sheet asks the child to write (RULE-4); before this run every 數學 screen shared one tab title.

Arial is the declared family; Chinese glyphs render through the platform's system CJK face (PingFang TC, Microsoft JhengHei). Loading a zh-Hant webfont is a rule violation, not a preference.

Superseded in part in phase 16 (2026-12-23), on the owner's order: the one webfont the app loads is 自由香港楷書 (Free HK Kai), for the model character alone — the Sheet's `sheet-model` role and 查字's 田字格, both through `.kai-char` in `globals.css` — in WOFF2 slices, each `@font-face` with the `unicode-range` of its own code points, `{typography.sheet-model}`'s system stack behind it. Every screen role above is as it was: the UI text loads no webfont.

## Layout & Spacing

Two content widths, and the auth card (before this run the app had five):

| Width | Screens |
|---|---|
| `{spacing.content-max}` (896px) | Every one-column screen: 字庫, 列印練習紙, 批改 and the two 語文 views; 數學 home, 題庫, 列印練習 and its detail, 設定, 練習 |
| `{spacing.wide-max}` (1280px) | The multi-column screens: 學習本 (its three columns per the 數學 PRD, NFR-1) and 題庫管理後台 (its tables) |
| `{spacing.auth-card-max}` (448px) | The sign-in card |

- **Bar and row** — full-bleed `{colors.surface}` with a hairline of `{colors.border}` under each; their inner container takes the width of the screen they sit on. Bar padding 16px top and bottom, 24px at the sides; row padding 8px top and bottom.
- **Content** — 24px top padding under the row (the row gives the separation that `py-8` and `py-10` gave on the 數學 screens), 24px at the sides.
- **Columns** — one column everywhere except the two wide screens; the 學習本 keeps `320px | 1fr | 260px` at 1024px and above and collapses per NFR-1.
- All other gaps and padding inherit Tailwind's 4px-base scale; no overrides.
- **Under 768px** — the bar is two rows: the screen's name and the corner, then the subject switch beside a subject nav that scrolls sideways (`mockups/key-phone.html`). The screen's own actions leave the bar for the top of the content. EXPERIENCE.md, Responsive & Platform, has the behavior.

## Elevation & Depth

Cards are flat: `{colors.border}` plus shadow-sm; nothing in the content casts more. Depth belongs to what floats above the page — a modal, the agent's drawer, the batch bar of 學習本, the toast of 練習 — and each keeps the level it was built with. What floats dims the page with one scrim, `{components.modal-overlay.scrim}`: it is the value four of the app's five overlays were built with (`bg-slate-900/40`); the 數學 goal form (`bg-black/40`) takes it, and the agent's drawer, the 新增題目 dialog and the manual-entry dialog already have it. ux-shengzi-list's token says 50 percent; its code says this.

## Shapes

Radii say "soft tool": cards and dialog panels `{rounded.2xl}`; buttons `{rounded.xl}`; inputs `{rounded.lg}`; and everything that names a state or a choice — badges, chips, the subject switch, the items of the subject nav — `{rounded.full}`. The `rounded-lg` primary buttons of the 數學 home, 題庫, 列印練習 and the batch bar take `{rounded.xl}` like every other button.

## Components

- **Page shell** — `{components.page-shell}`: the header bar, the subject nav, then the screen's content, on `{colors.page}`. The bar is white with a hairline; at its left the screen's name in `{typography.heading}` (the marking view keeps its 抄寫 / 默寫 kind chip beside the name; the detail of a 列印練習 shows the session's title instead, without the eyebrow it has today); at its right, in this order, the screen's own actions, the subject switch and the user corner. The row under it is white with a hairline and holds the nav items at the left. Composition: `mockups/key-list.html` (896px) and `mockups/key-math-book.html` (1280px).
- **Subject switch** — `{components.subject-switch}`: two pills side by side, 語文 then 數學, text-xs bold. The subject on screen is the current one — `{colors.primary}` fill, white text; the other is white with a `{colors.border}` border and `{colors.body}` text, darkening to `{colors.body-strong}` on hover. On 題庫管理後台 both are the other one.
- **Subject nav** — `{components.subject-nav}`: the screens of the subject on screen, left to right in working order, body text. A nav item is `{components.nav-item}` — `{colors.muted}`, no fill, `{colors.heading}` on hover; the current one `{components.nav-item-current}` — `{colors.primary-soft}` fill, `{colors.primary}` text, no hover change.
- **Screen actions** — `{components.header-action}` for a link-style action (＋ 新增生字詞 and 📋 批量貼上 keep their primary and secondary buttons from ux-shengzi-list). A link to another screen never sits here; it is a nav item.
- **User corner** — `{components.user-corner}`: the name of who is signed in, text-xs in `{colors.muted}`, then a `{components.button-quiet}` 登出. An error beside the button reads in `{components.user-corner.error}`. For an admin one quiet link more, 題庫管理後台, before 登出.
- **Not-found card** — `{components.not-found-card}`, centered in the content: a title, one body line, one primary button. The same recipe is the 無權限 card of /admin, whose button takes `{components.button-primary}`.
- **Error card** — the not-found card's recipe, `{components.not-found-card}`, bare on `{colors.page}` with no bar above it; its button reads 重新載入 in `{components.button-primary}`.
- **Tab title** — text only, in the browser's tab: the screen's name, a bar, Exam Champion (Typography).
- **Modal overlay** — `{components.modal-overlay}`: one scrim app-wide. Its behavior (focus held inside, Esc closes) is stage 1's, ux-shengzi-list, Interaction Primitives; this file fixes only what it looks like.
- **Named here, specified elsewhere** — the 對 and 錯 buttons and the Traffic Lights of 數學 have their colors above; their anatomy and behavior are as built (數學 PRD FR-13, FR-27, FR-32) until a 數學 spine writes them.

## Do's and Don'ts

| Do | Don't |
|---|---|
| One bar, one row, one corner, on every signed-in screen | A hand-rolled header on a new screen |
| `{colors.primary}` for every accent, /admin and the 題庫 included | A second blue, a named Tailwind color where a token exists |
| The screen's name as the h1 in the bar; content titles from h2 down | A second h1, a text-2xl title below the bar |
| Status text in `{colors.success-text}` and `{colors.danger}` | `#16a34a`, `#dc2626`, `#fecaca` |
| `{colors.wrong}` for a red light the student reports | `{colors.danger}` for an outcome, `{colors.wrong}` for an error |
| The wordmark in the tab title and on paper | An on-screen wordmark; "Math Champion" anywhere |
| ASCII "Exam Champion" as the tab title of the 語文 Sheet preview | A Chinese word in that one tab title |
