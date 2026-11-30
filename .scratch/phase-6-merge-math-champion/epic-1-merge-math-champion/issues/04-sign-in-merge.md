# 04: one sign-in

Status: done (2026-11-30)

Owner's decision, verbatim (2026-11-30): "要 Google 登录,不记 IP".

## What was done

- `src/features/auth/index.ts`: this repo's instance, plus
  `socialProviders.google` when both keys are set (`GOOGLE_SIGN_IN` exported),
  plus `role` as `user.additionalFields` (`input: false`). The session hooks
  still blank the IP address and the user agent; the user hook still nulls
  the image, and no longer forces the name to the email.
- `src/features/auth/queries.ts` (from math-champion: `getUserRole`,
  `getUserDisplayNames`) re-exported from the index; `display-name.ts`
  (`shownName`, tested): an email address is shown as 匿名, so the 題庫's
  attribution never prints one.
- math-champion's 26 `@/lib/auth` imports point at `@/features/auth`;
  `src/lib/auth` removed; its `(auth)/login` page removed.
- The login card gets a Google button above the form, shown when
  `GOOGLE_SIGN_IN`; the page passes it in.

## Coach defaults here

- Email + password stays beside Google (both apps had both).
- The name: Google's is kept; the app's card still sends the email.

## Verification

Signed in over HTTP as the dev user: `role=user`, `name` = the email,
`image=null`. `/api/auth/sign-in/social` answers an accounts.google.com URL
with the client id, the state and `/api/auth/callback/google` as the
redirect. Not verified: the last step with a real Google account.
