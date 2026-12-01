---
title: "Experience — Mark the Sheet (epic-marking-loop)"
ticket: "docs/initiative-exam-champion-stage-1/tickets/epic-marking-loop/epic-marking-loop.md"
status: final
created: "2026-11-27"
updated: "2026-11-27"
---

# Exam Champion — Marking Experience Spine

> Two surfaces, zh-Hant only: the session list at `/marking` and the marking view at `/marking/[id]`. Visual identity: `DESIGN.md`. Screen conventions (shell, feedback, no toasts): `ux-shengzi-list/EXPERIENCE.md`.

## Foundation

Responsive web, desktop or phone (the owner marks right after the child finishes, often at the kitchen table on the phone). Rows are full-width tap targets. No UI system; hand-rolled Tailwind per `DESIGN.md`. zh-Hant only. The child never sees these screens (RULE-1).

Superseded in part by `docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/EXPERIENCE.md` (phase 7, 2026-12-01): the "reached from" of the sessions list (Header link 批改 in the list's header bar is now the subject nav). Everything else here stands.

## Information Architecture

| Element | Reached from | Purpose |
|---|---|---|
| Sessions list `/marking` | Header link 批改 (added to the list's header bar) | Every print session: date, grade chip, 共 N 個, status 待批改/已批改; card links to the marking view |
| Marking view `/marking/[id]` | Session card | One row per sheet item; tap rows the child still got wrong; sticky marking bar |
| Marking bar | Sticky at the marking view's bottom | 已標記未會 N 個 + ✅ 完成批改 |
| After-marking state | Same view | Rows show final badges 已會/未會; link 返回字庫 |

- An already-已批改 session still opens, read-only: rows show final badges, no toggles, a line 已批改於 <date>.
- RULE-3 is the whole contract: tapped → not_known; unmarked on a marked session → known.

## Voice and Tone

Plain Traditional Chinese, terse. ✅ on 完成批改; digits + 個. The confirm dialog reads like the owner's own thought: 完成後其餘 N2 個將標記為已會，確定？

## Component Patterns

| Component | Use | Behavioral rules |
|---|---|---|
| Session card | List body | Links to the marking view; status badge 待批改 (neutral) or 已批改 (success). |
| Item row | Marking view | Tap toggles tapped/idle; tapped = danger-tinted + 仍未會 suffix. Multi-tap allowed; untap before finishing is free. |
| Marking bar | Sticky footer | Count updates live via aria-live=polite; ✅ 完成批改 opens the confirm; on confirm the server applies RULE-3 and re-renders. |
| Confirm dialog | 完成批改 | window.confirm is enough at this stakes; cancel returns to marking. |

## State Patterns

| State | Surface | Treatment |
|---|---|---|
| No sessions | List body | Empty-state card: 還沒有練習記錄 + link to the picker. |
| All items already marked | Marking view | Read-only 已批改 state; the bar is hidden. |
| Saving the marking | Marking bar | Button reads 批改中… and disables. |

## Accessibility Floor

- Rows are buttons with aria-pressed reflecting the tapped state; the count announces via aria-live=polite.
- Tap targets ≥ 44px; visible focus on all controls.

## Key Flows

### Flow 1 — Friday after practice, at the kitchen table

1. The child finished the sheet. The owner opens /marking, taps today's session (待批改, 小三, 共 18 個).
2. The child's paper shows three words wrong. The owner taps those three rows — each turns danger-tinted with 仍未會; the bar reads 已標記未會 3 個.
3. They tap ✅ 完成批改 → 完成後其餘 15 個將標記為已會，確定？ → confirm.
4. **Climax:** The rows flip — three 未會, fifteen 已會 badges — and next week's picker offers exactly the three shaky words first. Nothing to remember, nothing to write down.

Failure: the save fails → inline danger line in the bar, taps intact; retry is safe (marking is idempotent: it sets states, never increments).

## Responsive & Platform

Phone-first for this epic: the marking moment is portable. Rows go full-width, the sticky bar spans the viewport, the confirm is native. Desktop works identically, wider.

## State Persistence Note (contract for the implementer)

- 完成批改 is one server action over the session: set tapped items' 生字詞 to not_known, all other session items to known, session status to marked — idempotent per session.
- 生字詞 states live in the List (epic-shengzi-list schema); the session only snapshots what was printed. Re-marking a session may repair, but a 生字詞 marked not_known on any session is simply not_known.
