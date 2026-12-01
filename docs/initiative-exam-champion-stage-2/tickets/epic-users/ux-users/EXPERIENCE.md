---
title: "Experience — Sign in: every user a List of their own (epic-users)"
ticket: "docs/initiative-exam-champion-stage-2/tickets/epic-users/epic-users.md"
status: final
created: "2026-11-27"
updated: "2026-11-27"
---

# Exam Champion — Sign-in Experience Spine

> Signing in and out, zh-Hant only: one page where a parent signs in or signs up, the user corner on every screen, and the redirect that keeps a signed-out visitor out. Visual identity: `DESIGN.md`. Dialog, header and feedback conventions: stage 1's `ux-shengzi-list/EXPERIENCE.md`; this spine states only what it adds.

## Foundation

Responsive web, desktop-first, phone-usable, as stage 1. One new screen at `/login`; every other screen gains the user corner. No UI system; hand-rolled Tailwind per `DESIGN.md`. The child has no account and never sees `/login`: the parent operates everything (RULE-1). The app sends no email, so the page verifies nothing by mail and resets nothing by mail.

Superseded in part by `docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/EXPERIENCE.md` (phase 7, 2026-12-01): three lines that phase 6 had made stale: "There is no settings screen" (設定 is a 數學 screen, in the 數學 row), "No social sign-in buttons" (Google is offered when its two keys are set, the owner 2026-11-30), and the User corner row's five 語文 headers (every signed-in screen of both subjects now). Everything else here stands.

## Information Architecture

| Element | Reached from | Purpose |
|---|---|---|
| 登入 form | `/login` (default); any signed-out visit to /list, /print or /marking | 電郵 + 密碼 → the List, or the page the visitor came for |
| 註冊 form | `/login` mode link; `/login?mode=signup` | 電郵 + 密碼 → a new user with an empty List |
| User corner | Header of /list, /print, /print/[id], /marking, /marking/[id] | The signed-in email; 登出 |
| Empty List | After 註冊, and for any user with no 生字詞 | The stage-1 empty state 尚未錄入生字詞, with its ＋ 新增生字詞 |

- `/login` is the only screen without a session; `/` keeps sending to `/list`, which sends a signed-out visitor on to `/login`.
- There is no settings screen. Signing out is the only account action.

## Voice and Tone

Plain Traditional Chinese, terse, as the List. Errors say what to do, never what went wrong inside.

| Do | Don't |
|---|---|
| 登入 / 註冊 / 登出 | 欢迎回来 / 立即体验 |
| 電郵 / 密碼 | 用戶名 |
| 密碼至少 8 個字元 | 密码强度不足 |
| 電郵或密碼不正確 | 此電郵未註冊 |
| 這個電郵已註冊，請直接登入 | Error: user already exists |
| 登入中… / 註冊中… | A spinner with no label |

## Component Patterns

Behavioral. Visual specs in `DESIGN.md`, section Components.

| Component | Use | Behavioral rules |
|---|---|---|
| Auth card | `/login` | Title reads 登入 or 註冊 by mode. Two fields, one full-width primary button, one mode link. The mode lives in the URL (`?mode=signup`), so a refresh or a shared link keeps it. |
| 登入 form | Auth card, 登入 | On submit the button reads 登入中… and disables. Wrong pair: 電郵或密碼不正確 above the button, the email kept, the password cleared. Success: the visitor goes to the `callbackURL` path, else `/list`. |
| 註冊 form | Auth card, 註冊 | Under 密碼 a faint line 密碼至少 8 個字元. A shorter password or a malformed email is refused before leaving the page, with the same line in `{colors.form-error}`. An email already signed up: 這個電郵已註冊，請直接登入, and the mode link is one tap away. Success: signed in, then `/list`. |
| User corner | Every header | Shows the signed-in email. 登出 signs out and lands on `/login`; nothing else asks for confirmation. |
| Signed-out redirect | Proxy on protected screens | A visit without a session goes to `/login?callbackURL=<the path asked for>`; only a path inside the app is honored, never an outside address. |

## State Patterns

| State | Surface | Treatment |
|---|---|---|
| Empty field | Auth card | 請輸入電郵 / 請輸入密碼 under the field; nothing is sent. |
| Password too short | 註冊 form | 密碼至少 8 個字元 in `{colors.form-error}`. |
| Wrong pair | 登入 form | 電郵或密碼不正確 above the button; no hint which field was wrong. |
| Email taken | 註冊 form | 這個電郵已註冊，請直接登入; the mode link switches to 登入 with the email kept. |
| Submitting | Both forms | Button reads 登入中… / 註冊中… and disables. |
| Server failure | Both forms | 儲存失敗，請再試一次 above the button; typed text kept. |
| Session ends mid-use | Any protected screen | The next visit goes to `/login` with `callbackURL`; signing in returns to that page. |

## Interaction Primitives

- Pointer, touch and keyboard; Enter in either field submits.
- The session is a cookie; a visitor stays signed in on that browser until 登出 or the session expires.
- No social sign-in buttons, no remember-me box, no forgotten-password link: none of them is backed this stage.

## Accessibility Floor

- Each input sits in its `<label>` (電郵, 密碼); the button is a real submit.
- Errors are text tied to their field (aria-describedby) and announced (aria-live=polite on the error line); never color alone.
- After a failed submit focus moves to the first field to fix; after signing in, focus lands on the page heading.
- 登出 is a real button in the Tab order, after the header actions.

## Key Flows

### Flow 1 — Another family starts (a second parent, Sunday afternoon)

1. The owner sends the link. The parent opens it and lands on `/login`, form reading 登入.
2. They tap 沒有帳號？註冊; the card re-titles 註冊. They type an email and a seven-character password; the line under the field turns red: 密碼至少 8 個字元.
3. They add a character and submit. The button reads 註冊中…, then they are on `/list`, which shows 尚未錄入生字詞 and its ＋ 新增生字詞.
4. **Climax:** They paste the week's block under 小二 and the List fills — theirs alone. In /print nothing of the owner's appears; in /marking there is no Sheet yet. The header shows their own email and 登出.

Failure: the email is already signed up → 這個電郵已註冊，請直接登入; one tap on 已有帳號？登入 keeps the email and asks for the password.

### Flow 2 — The owner comes back to the List of stage 1 (Monday evening)

1. The owner opens `/list` and is sent to `/login?callbackURL=/list`.
2. They sign in with the account the stage-1 List was assigned to.
3. **Climax:** `/list` opens as they left it — every 生字詞 with its state — and /marking lists the Sheets printed in stage 1. They tap 🖨️ 列印 and the picker shows exactly the not-known ones.

Failure: they sign in with a different account → an empty List, 尚未錄入生字詞, and no trace of the other's 生字詞.

## Contract for the implementer

- Every screen and every server action reads the session first; without one, a screen redirects to `/login` and an action is refused (FR-13).
- Every query and write on a 生字詞, a hint or a Sheet carries the signed-in user, and an id that is not that user's reads as not found (FR-14, RULE-5).
- The 生字詞 and Sheets that exist before users do are assigned to the owner's user by a one-time command, run once, before anyone else signs up (FR-15).
