---
type: epic
title: "Sign in: every user a List of their own"
parent: initiative-exam-champion-stage-2
covers: ["R5", "R6", "R7", "R8"]
sources: []
companions: ["docs/initiative-exam-champion-stage-2/tickets/epic-users/ux-users/DESIGN.md", "docs/initiative-exam-champion-stage-2/tickets/epic-users/ux-users/EXPERIENCE.md", "docs/initiative-exam-champion-stage-1/tickets/epic-shengzi-list/ux-shengzi-list/EXPERIENCE.md"]
after: ["epic-recall-sheet"]
status: in-progress
risk: high
refined: true
---

# Sign in: every user a List of their own

## Description

Any parent signs up with an email and a password and keeps a List of their
own. Nobody reaches a screen or an action without signing in; signed in, a
user reaches only their own 生字詞, hints and Sheets. The List and Sheets of
stage 1 stay the owner's. Every record and screen gets its user, the recall
Sheet's among them.

## Outcome

A family other than the owner's can use the loop alone, and no user ever sees
a 生字詞 that is not theirs.

## Requirements

1. **R1 (parent R5).** A parent can sign up with an email and a password, and
   then sign in and sign out.
2. **R2 (parent R6).** Nobody reaches a screen or an action without signing
   in, apart from signing up and signing in.
3. **R3 (parent R7).** A user sees and changes only their own 生字詞, hints
   and Sheets; no route reaches another user's.
4. **R4 (parent R8).** The List and Sheets that exist before users do belong
   to the owner and to nobody else once users exist.

## Constraints

- Every 生字詞, hint and Sheet belongs to exactly one user, and only that
  user, signed in, sees or changes it (RULE-5).
- A password is stored only as a hash, and the app never shows it, prints it
  or logs it (RULE-6).
- The child never uses the app (RULE-1); all text is Traditional Chinese, the
  sign-up and sign-in screens included (RULE-2).
- Build on what math-champion already has where it fits: its sign-in by email
  and password is reused, not rebuilt; math-champion itself is never modified
  (stage-1 PRD, Decisions).
- The app sends no email: no email verification, no password reset by mail;
  no other way to sign in, no child profiles under one user, no settings
  beyond signing out (stage-2 PRD, Non-goals).
- A user's record holds an email address, a password hash and a sign-in
  session, besides the List and the Sheets; nothing else is stored or sent
  (stage-2 PRD, Data and compliance; a coach default).

## Done when

Each check names the deployed site; until it is deployed it runs on the local
build (the initiative's Notes).

- On the deployed site, a second person signs up with an email and a
  password of at least eight characters and lands on an empty List.
- A signed-out visit to /list, /print, /print/[id], /marking or /marking/[id]
  lands on /login; signing in returns to the page asked for.
- The owner signs in and finds the List and the printed Sheets of stage 1.
- Signed in as one user, the id of another user's Sheet or 生字詞 reads as not
  found on every screen, and every server action refuses it.
- 登出 ends the session; the next visit to a protected screen lands on /login.
- No password is stored in plain text and none appears in a log.

## Boundaries

- The recall Sheet itself belongs to epic-recall-sheet; this epic only gives
  its records and screens a user.
- No email is sent, so nothing is verified or reset by mail; a forgotten
  password is the owner's to reset by hand (stage-2 OQ-9).
- No social sign-in, no child profiles, no settings screen.
- math-champion is consumed, not owned: its auth setup is copied in, never
  modified.

## References

- parent — docs/initiative-exam-champion-stage-2/initiative-exam-champion-stage-2.md,
  Requirements R5 to R8; Constraints; Boundaries
- design — docs/initiative-exam-champion-stage-2/tickets/epic-users/ux-users/DESIGN.md
- experience — docs/initiative-exam-champion-stage-2/tickets/epic-users/ux-users/EXPERIENCE.md

## Notes

- Open question: OQ-8 — who may sign up; owner; needed before the app is
  deployed for others; until answered anyone can.
- Open question: OQ-9 — who resets a forgotten password when the app sends
  no email; owner; until answered the owner does, by hand.
- Assumption: one page at /login with a 登入 / 註冊 mode switch; the email in
  the header rather than a name; the error wording; the one-time assignment of
  the stage-1 data as a command the owner runs, not a screen (ux-users
  memlog).
- Assumption: the prompt of pinyin plus a hint and one user per child are
  stage-2 PRD defaults the owner has not accepted; if the owner asks for
  several children under one user, this epic is re-sliced.
- Decision: 2026-11-27, sign-in by email and password through better-auth, as
  math-champion has it: minimum eight characters, no email verification; its
  core tables (user, session, account, verification) live in a new auth
  feature schema. What stays inside them is kept to the PRD's line: the
  library's required name is the email address, and no image, IP address or
  user agent is kept — switched off where the library allows, and otherwise
  recorded in this epic's spec as the one deviation. It needs one new
  variable, `BETTER_AUTH_SECRET`, registered in AGENTS.md §State truth in the
  commit that first reads it.
- Decision: 2026-11-27, two guards, not one: the proxy sends a signed-out
  visit to /login on the cookie alone, and every page and server action
  re-reads the session and checks that each id it is given belongs to that
  user. The proxy is a convenience; the check in the page and action is the
  boundary.
- Decision: 2026-11-27, every 生字詞 and Sheet gains its user; a 生字詞 is
  unique by its text within one user's List (it was unique across the whole
  table), so marking matches a Sheet item to its 生字詞 by user and text.
- Decision: 2026-11-27, the stage-1 data becomes the owner's by a one-time
  command that assigns every 生字詞 and Sheet without a user to the owner's
  account, run before anyone else signs up.
- Decision: 2026-11-27, tracer path: sign up → an empty List; sign out → a
  protected screen sends to /login → sign in → the same List. The leaf slices
  are cut by the Matt Pocock pipeline under `.scratch/`, per the stage-1
  scope ruling.
