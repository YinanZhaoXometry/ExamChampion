---
type: initiative
title: "Exam Champion stage 2 — 生字詞 written from memory, and every user a List of their own"
sources: ["docs/prd-exam-champion-stage-2/prd-exam-champion-stage-2.md", "docs/prd-exam-champion/prd-exam-champion.md"]
companions: []
after: []
status: in-progress
risk: high
---

# Exam Champion stage 2 — 生字詞 written from memory, and every user a List of their own

## Description

When done, a user picks a Batch, chooses the recall kind, and prints a Sheet
that asks the child to write each 生字詞 from memory, told by its pinyin and
its hint and never by its characters, then marks it as before. And any parent
can sign up with an email and a password and keep a List of their own that
nobody else can see. The child, as in stage 1, only ever writes on paper.

Built from the stage-2 PRD, whose design calls are the coach's defaults of
2026-11-27, tagged there until the owner's read (Notes).

## Outcome

The owner's child writes 生字詞 with nothing to copy, the way a 默書 and an
exam ask, and loses no marks on what a recall Sheet marked known (PRD SM-2,
read with SM-1); a user other than the owner finishes the loop alone and never
sees a 生字詞 that is not theirs (PRD SM-3).

## Requirements

1. **R1 (FR-8):** A user can choose the kind of Sheet when having a Batch
   compiled: copy or recall.
2. **R2 (FR-9):** A user can have a Batch compiled into a recall Sheet with
   writing grids for each 生字詞, its pinyin (filled in by the app, correctable
   before printing) and its hint when it has one.
3. **R3 (FR-10):** A user can give a 生字詞 a hint, change it and clear it,
   from the List or from a recall Sheet's preview. The hint stays on the
   生字詞; on a recall Sheet it prints with every character hidden that a
   生字詞 on that Sheet asks the child to write.
4. **R4 (FR-11):** Before printing a recall Sheet, a user sees each 生字詞 as
   the child will see it, and the app points out the single characters among
   them that have no hint.
5. **R5 (FR-12):** A parent can sign up with an email and a password, and
   then sign in and sign out.
6. **R6 (FR-13):** Nobody reaches a screen or an action without signing in,
   apart from signing up and signing in.
7. **R7 (FR-14):** A user sees and changes only their own 生字詞, hints and
   Sheets; no route reaches another user's.
8. **R8 (FR-15):** The List and Sheets that exist before users do belong to
   the owner and to nobody else once users exist.

## Constraints

- A recall Sheet never prints a character that a 生字詞 on it asks the child
  to write: not in the 生字詞, not in its hint, not in another 生字詞's hint
  (RULE-4).
- Every 生字詞, hint and Sheet belongs to exactly one user, and only that
  user, signed in, sees or changes it (RULE-5).
- A password is stored only as a hash; the app never shows it, prints it or
  logs it (RULE-6).
- Stage 1's rules stay in force: the child never uses the app (RULE-1); all
  text is Traditional Chinese, the sign-up and sign-in screens included
  (RULE-2); known and not known follow marking (RULE-3) (stage-1 PRD).
- Build on what math-champion already has where it fits: its sign-in by email
  and password is reused, not rebuilt (stage-1 PRD, Decisions).

## Done when

Each check names the deployed site. Until the site is deployed it is run on
the local build, and run again once it is (Notes).

- On the deployed site, a user picks a Batch of not-known 生字詞, chooses
  the recall kind, and the preview shows each 生字詞's pinyin and hint but no
  characters, the single characters without a hint pointed out (FR-8, FR-9,
  FR-11).
- The printed recall Sheet gives, for each 生字詞, its pinyin and its hint
  above empty writing grids, and no character that a 生字詞 on it asks for
  (FR-9, FR-10, RULE-4).
- A hint given, changed or cleared in the List's dialog or on the preview is
  what the next Sheet prints (FR-10).
- A recall Sheet marks as a copy Sheet does: the marked 生字詞 become not
  known, the rest known (stage-1 FR-7, RULE-3).
- A second person signs up with an email and a password and lands on an empty
  List; the owner signs in and finds the stage-1 List and Sheets (FR-12,
  FR-15).
- Signed out, every screen sends the visitor to sign in and every action is
  refused; signed in as one user, no route reaches another user's 生字詞,
  hint or Sheet (FR-13, FR-14, RULE-5).
- A copy Sheet prints as it did in stage 1 (stage-2 PRD, Change boundary).

## Boundaries

- No screen and no login for the child; nothing but remembering 生字詞; no
  sound or speech, Cantonese romanization, stroke-order animation or
  preloaded character list (stage-2 PRD, Non-goals).
- No built-in hints: a hint is the user's own text (stage-2 PRD, Non-goals).
- The app sends no email: no email verification, no password reset by mail
  (stage-2 PRD, Non-goals).
- No other way to sign in, no child profiles under one user, no settings
  beyond signing out (stage-2 PRD, Non-goals).
- Picking stays as stage 1 built it: not-known 生字詞 only, so a recall Sheet
  does not take a 生字詞 already marked known (stage-1 FR-4; stage-2 OQ-10).
- The production deployment: no epic of this stage owns it (Notes).
- math-champion is consumed, not owned: reused where it fits, never modified
  (stage-1 PRD, Decisions).
- No date is set for this stage.
- Tracer path: sign in, pick a Batch, choose recall, check the preview, print,
  mark; beside it, a second person signs up and sees an empty List.
- Touch point: the List (`/list` and its 單個錄入 dialog), built by stage 1's
  epic-shengzi-list — gains the 提示 field (epic-recall-sheet) and the user
  corner (epic-users); entering, grouping and filtering stay as they are.
- Touch point: the picker and the preview (`/print`, `/print/[id]`), built by
  stage 1's epic-sheet-print — gain the kind and the recall block
  (epic-recall-sheet) and the user corner (epic-users); the copy Sheet stays
  as it is.
- Touch point: the sessions list and the marking view (`/marking`,
  `/marking/[id]`), built by stage 1's epic-marking-loop — gain the kind chip
  (epic-recall-sheet) and the user corner (epic-users); marking itself stays
  as it is.

## References

- prd — docs/prd-exam-champion-stage-2/prd-exam-champion-stage-2.md,
  Requirements (FR-8 to FR-15); Rules (RULE-4 to RULE-6); Non-goals; MVP
  scope; Change boundary; Decisions; Open questions
- prd (stage 1) — docs/prd-exam-champion/prd-exam-champion.md, Requirements
  (FR-4, FR-7); Rules (RULE-1 to RULE-3); Decisions
- glossary — docs/GLOSSARY.md

## Notes

- Open question: stage-1 OQ-1 — can this child read pinyin well enough for a
  recall Sheet; only the owner knows; needed before the first recall Sheet is
  used; the recall Sheet is built on the default that he can (stage-2 PRD
  FR-9).
- Open question: OQ-8 — who may sign up, anyone or only families the owner
  lets in; owner; needed before the app is deployed for others; the default
  is anyone.
- Open question: OQ-9 — who resets a forgotten password when the app sends
  no email; owner; needed when a user outside the owner's family signs up;
  the default is the owner, by hand.
- Open question: OQ-10 — may a recall Sheet also take 生字詞 already marked
  known; owner; needed once the owner wants to test known 生字詞; the default
  is no.
- Open question: the production deployment — the owner's Neon project and the
  Vercel deployment, as in stage 1 (CONTRIBUTING.md, section 4). No epic of
  this stage owns it. It blocks the acceptance of both epics, not their
  build: until the site is deployed, every "deployed site" check above runs on
  the local build, and it runs again once it is.
- Takes over stage-1 R6 (FR-6), the recall kind of Sheet, which stage 1
  deferred on 2026-11-25 to the version after.
- Assumption: every tagged line of the stage-2 PRD is a coach default of
  2026-11-27 that the owner has not accepted, among them the prompt of pinyin
  plus a hint, the hint kept on the 生字詞, one kind per Sheet, one user per
  child, email and password only, the recall Sheet before users, RULE-4,
  RULE-6, SM-2 and SM-3, and only an email address and a password hash stored
  per user; the PRD's tag marks each of the twenty-one.
- Decision: 2026-11-27, autonomous run. The owner called for the stage
  ("继续做第二版：凭记忆写的练习纸（等 OQ-1 拼音、OQ-2 同音字提示）、多用户登录（OQ-7）。",
  owner, 2026-11-27) and answered none of the three questions put on
  2026-11-27; the tree is built on the PRD's defaults and every one of them
  is recorded here and in the PRD for the owner's veto.
- Decision: 2026-11-27, no platform-baseline epic. Stage 1 built the
  scaffold (phases 1 to 3 merged on `main`). The production deployment stays
  deferred to the owner's access, as it was in stage 1; it is not built here.
- Decision: 2026-11-27, no architecture spine run: the owner declined it on
  2026-11-26 (stage-1 initiative memlog). Decisions that several epics share
  stand as epic decisions in each epic's Notes.
