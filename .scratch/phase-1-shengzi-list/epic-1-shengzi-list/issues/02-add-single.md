# 02: Add single — ＋ 新增生字詞 dialog

**What to build:** the owner clicks ＋ 新增生字詞 and the 單個錄入 dialog
opens (titled 單個錄入): a 生字詞 text input and a 年級 select (小一…小六).
儲存 submits through a server action; the entry lands `not_known` and the
list refreshes in place. Submitting text that already exists anywhere in the
List shows the inline error beside the button (danger red) and keeps
everything typed. Pending shows 錄入中… with the button disabled. Secondary
action dismisses without saving.

Spec: [spec.md](../spec.md) · UI: UX spines Component Patterns (單個錄入),
Voice and Tone, State Patterns, Accessibility Floor · IDs: R1, FR-1, RULE-3
(initial state).

**Blocked by:** 01-scaffold-tracer.

**Status:** ready-for-agent

- [x] adding a new 生字詞 with a 年級 puts it in the List, state 未會, correct 年級 section
- [x] duplicate text (trimmed) anywhere in the List is refused inline with everything typed retained, per the UX error pattern
- [x] empty input refused inline (請輸入生字詞)
- [x] pending label, dismiss-without-save, focus trap and Esc/取消 dismissal per the Accessibility Floor
- [x] dialog visuals match the DESIGN spine (panel, scrim, buttons)
- [x] unit tests at the spec's seam: insert-path validation (trim, duplicate check, state default)

## Comments

- 2026-11-27, done by the agent session: seam tests 8/8; server action validates via entries.ts and inserts with RULE-3 default; dialog per the UX spines (單個錄入 title, pending 錄入中…, inline duplicate/empty errors, Esc/取消 dismiss). Verified: vitest, typecheck, lint, dev-server smoke (button renders, HTTP 200). Interactive click-through left for the owner at merge eyeball.
