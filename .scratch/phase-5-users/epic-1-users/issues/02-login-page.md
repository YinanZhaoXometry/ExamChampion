# 02: Login page — 登入 and 註冊 in one place

**What to build:** `/login` holds one card that switches between 登入 and 註冊 with a link under the form; the mode lives in the URL (`?mode=signup`). Both take 電郵 and 密碼; 註冊 shows 密碼至少 8 個字元 under the field. Nothing is sent until the form's own checks pass (請輸入電郵 / 請輸入密碼 / 密碼至少 8 個字元). The library's refusals are put into plain words: a wrong pair is 電郵或密碼不正確 and never says which field; a taken email is 這個電郵已註冊，請直接登入, with the mode link one tap away; anything else is 儲存失敗，請再試一次. Success lands on the `callbackURL` path when it is a path inside the app, else `/list`. The card carries no link that promises an email: no verification, no reset.

Spec: [spec.md](../spec.md) (Implementation Decisions: signing up and in, what the card says, where sign-in lands) · UI:
[DESIGN.md](../../../../docs/initiative-exam-champion-stage-2/tickets/epic-users/ux-users/DESIGN.md)
+ [EXPERIENCE.md](../../../../docs/initiative-exam-champion-stage-2/tickets/epic-users/ux-users/EXPERIENCE.md)
(Auth card, 登入 form, 註冊 form, State Patterns) · IDs: R1; RULE-2.

**Blocked by:** 01-auth-tracer.

**Status:** ready-for-agent

- [x] `/login` shows the 登入 form by default; 沒有帳號？註冊 switches to 註冊 and the URL carries `?mode=signup`; a refresh keeps the mode
- [x] an empty email or password shows its line under the field and sends nothing; a sign-up password under eight characters is refused the same way
- [x] signing up with a fresh email lands signed in on `/list`; with `?mode=signup&callbackURL=/print` it lands on `/print`
- [x] signing in with a wrong pair shows 電郵或密碼不正確, keeps the email and clears the password
- [x] signing up with a taken email shows 這個電郵已註冊，請直接登入; the mode link keeps the typed email
- [x] `callbackURL=https://example.com`, `//example.com/x` and an empty one each land on `/list`
- [x] the card shows no forgotten-password or verify link
- [x] seams: the form check, the error mapping, the callback path

## Comments


- 2026-11-27, done by the agent session. Driven in headless Chrome: an empty submit shows 請輸入電郵 under the field and focuses it; 沒有帳號？註冊 turns the card into 註冊 with `?mode=signup` in the URL and 密碼至少 8 個字元 under the field; a seven-character password is refused there; a fresh email lands signed in on `/list`; a wrong pair shows 電郵或密碼不正確 with the email kept and the password cleared; a taken email shows 這個電郵已註冊，請直接登入; the typed email survives the mode switch (the URL is replaced, the card is not reloaded); `callbackURL=https://example.com` lands on `/list` and `callbackURL=/print` on `/print`; the card carries no forgotten-password or verify link. The library's real codes, which the mapping reads: `INVALID_EMAIL_OR_PASSWORD` (401, also for an unknown email), `USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL` (422), `PASSWORD_TOO_SHORT` (400), `INVALID_EMAIL` (400).
