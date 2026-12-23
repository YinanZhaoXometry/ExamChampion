---
title: "Exam Champion, second stage: the recall kind of Sheet, and more than one user"
template: prd
version: 1.1.0
description: "Requirements a team builds from, at any altitude."
not_for: "Deciding whether to build (`opportunity`) or writing down why (`brief`); a very simple project (`prd-light`); one feature for a coding agent (`agent-spec`); a regulated or contracted baseline (`srs`); what a business signs for when the builder is a separate party (`brd`)."
facilitation_order: [document-purpose, vision, users-and-journeys, glossary, features-and-requirements, rules?, non-goals, mvp-scope, success-metrics, quality-and-constraints?, change-boundary?, ai-behavior-and-evaluation?, experience-and-platform?, stakeholders-risks-and-rollout?, integrations-and-operations?, data-and-compliance?, api-contract-and-versioning?, slos-and-performance-budgets?, consumer-migration?, developer-experience?, hardware-and-deployment?, stories?, decisions?, open-questions]
guidance: guidance-planning
rubric: rubric-planning
status: final
created: "2026-11-27"
updated: "2026-11-27"
---

# Exam Champion, second stage: the recall kind of Sheet, and more than one user

## Table of Contents

- [Document purpose](#document-purpose): who reads this, where the inputs live
- [Vision](#vision): recall instead of copy; more than one user
- [Users and journeys](#users-and-journeys): who a user is, UJ-2, UJ-3
- [Glossary](#glossary): kind, Sheet, hint, user
- [Features and requirements](#features-and-requirements): FR-8 to FR-15
- [Rules](#rules): RULE-4 to RULE-6
- [Non-goals](#non-goals): no email, no built-in hints, no child profiles
- [MVP scope](#mvp-scope): recall Sheet first, users second
- [Success metrics](#success-metrics): SM-2, SM-3
- [Change boundary](#change-boundary): what stage 1 built stays
- [Data and compliance](#data-and-compliance): what a user's record holds
- [Decisions](#decisions): the defaults taken and what each beat
- [Open questions](#open-questions): OQ-8 to OQ-10

## Document purpose

Requirements for the second stage of Exam Champion, for the epics that build
it. It builds on the brief
(`docs/brief-exam-champion/brief-exam-champion.md`) and on the stage-1 PRD
(`docs/prd-exam-champion/prd-exam-champion.md`); neither is repeated here.
The stage-1 PRD's FR-1 to FR-7 and RULE-1 to RULE-3 stay in force, and ids
here continue after them. This stage delivers the two things that PRD left
for the version after: the recall kind of Sheet (its FR-6, OQ-1, OQ-2) and
multi-user login (its OQ-7). The owner called for both (owner, 2026-11-27:
"继续做第二版：凭记忆写的练习纸（等 OQ-1 拼音、OQ-2 同音字提示）、多用户登录（OQ-7）。").

Tagged lines are the coach's defaults. The owner was asked on 2026-11-27
whether this child reads pinyin, how a recall Sheet tells homophones apart,
and how users are split, and answered none of the three. Each tagged line
stands until the owner accepts or changes it.

## Vision

Stage 1's loop has one kind of Sheet: the child copies each 生字詞 with its
model in front of him. A 默書 and an exam give no model. The second stage adds
the recall kind: the child writes each 生字詞 from memory, told which one by
its pinyin and, where one pinyin matches many characters, by a hint (FR-9, a
default that waits for the owner's read). The rest of the loop is as stage 1
built it: pick a Batch, print, mark (UJ-2).

Stage 1 also has one user. The owner's direction is multi-user login (owner,
2026-11-25: "后面应该要支持多用户登录"). The second stage gives every user a
List of their own that nobody else can see (UJ-3).

## Users and journeys

A user is a parent who signed up and runs the app for one child.
[ASSUMPTION: one user per child; a family with two children signs up twice,
the parent operating both.] The owner was the only user until now. The child
writes on paper and never uses the app.

UJ-2. A user prints a recall Sheet and marks it. The user picks a Batch of
not-known 生字詞 (FR-4) and chooses the recall kind. The app shows each 生字詞
as the child will see it, pinyin and hint but no characters, and points out
the single characters that have no hint. The user gives a hint where one is
needed and prints. The child writes from memory. The user marks the Sheet as
before. Realized by FR-4, FR-7, FR-8, FR-9, FR-10 and FR-11.

UJ-3. Another parent signs up; the owner's List stays the owner's. The parent
opens the app, signs up with an email and a password, and lands on an empty
List; everything entered from then on is theirs. The owner signs in and finds
the List and the printed Sheets of stage 1 as they were. Neither can open the
other's. Realized by FR-12, FR-13, FR-14 and FR-15.

## Glossary

Stage-1 terms keep their meanings. One changes and three are added;
`docs/GLOSSARY.md` takes these lines with this document.

- **kind**: which Sheet is made from a Batch, copy or recall. A Sheet has one
  kind.
- **Sheet**: the PDF compiled from a Batch, printed for the child to write
  on. A copy Sheet shows each 生字詞 to copy. A recall Sheet gives the pinyin
  and the hint, if any, and never the 生字詞.
- **hint (提示)**: a text the user gives a 生字詞 so the child can tell which
  one its pinyin means, such as a word it belongs in. Kept on the 生字詞;
  printed on recall Sheets only.
- **user (用戶)**: a parent who signed up with an email and a password. Owns
  one List and its Sheets.

## Features and requirements

**Write from memory**

- FR-8. A user can choose the kind of Sheet when having a Batch compiled:
  copy or recall. [ASSUMPTION: one kind per Sheet; no Sheet mixes copy and
  recall 生字詞, and there is no third kind.] Realizes stage-1 FR-6.
- FR-9. A user can have a Batch compiled into a recall Sheet with writing
  grids for each 生字詞, its pinyin (filled in by the app, correctable before
  printing as on a copy Sheet) and its hint when it has one.
  [ASSUMPTION: the default answer to stage-1 OQ-1 and OQ-2. This child reads
  pinyin, and a hint tells homophones apart; the brief had the owner accept a
  prompt of pinyin alone.]
- FR-10. A user can give a 生字詞 a hint, change it and clear it, from the
  List or from a recall Sheet's preview. [ASSUMPTION: the hint is kept on the
  生字詞, not on each Sheet.] On a recall Sheet the hint prints with every
  character hidden that a 生字詞 on that Sheet asks the child to write.
  [ASSUMPTION: hidden by the app, in place of refusing a hint that contains
  them.] (2026-12-22, phase 14: a hint typed in Simplified is saved and
  printed in its Traditional form, and the preview shows the hint as saved —
  stage-1 PRD RULE-8.)
- FR-11. Before printing a recall Sheet, a user sees each 生字詞 as the child
  will see it, and the app points out the single characters among them that
  have no hint. [ASSUMPTION: only single characters are pointed out; a word's
  pinyin usually names it by itself.]

**Sign in, and keep each List to its user**

- FR-12. A parent can sign up with an email and a password, and then sign in
  and sign out. [ASSUMPTION: email and password only, as math-champion has
  it.]
- FR-13. Nobody reaches a screen or an action without signing in, apart from
  signing up and signing in.
- FR-14. A user sees and changes only their own 生字詞, hints and Sheets; no
  route reaches another user's.
- FR-15. The List and Sheets that exist before users do belong to the owner
  and to nobody else once users exist. [ASSUMPTION: assigned to the owner's
  user before anyone else signs up.]

## Rules

- RULE-4. A recall Sheet never prints a character that a 生字詞 on it asks the
  child to write: not in the 生字詞, not in its hint, not in another 生字詞's
  hint. [ASSUMPTION: the coach's rule; not said by the owner.]
- RULE-5. Every 生字詞, hint and Sheet belongs to exactly one user, and only
  that user, signed in, sees or changes it. [ASSUMPTION: yes to the second
  half of stage-1 OQ-7, must families see only their own List.]
- RULE-6. A password is stored only as a hash, and the app never shows it,
  prints it or logs it: a password reused on another site must not be exposed
  through this one. [ASSUMPTION: the coach's rule; not said by the owner.]

RULE-1 to RULE-3 stay as the stage-1 PRD states them. All text is Traditional
Chinese, the sign-up and sign-in screens included.

## Non-goals

- As in stage 1: no screen and no login for the child, and nothing but
  remembering 生字詞 (owner, 2026-11-25); no sound or speech, Cantonese
  romanization, stroke-order animation or preloaded character list (accepted
  by the owner, 2026-11-25).
- No built-in hints. [ASSUMPTION: no list of words to draw a hint from; a
  hint is the user's own text.]
- The app sends no email. [ASSUMPTION: no mail service in this stage, so no
  email verification and no password reset by mail.]
- No other way to sign in, no child profiles under one user, no settings
  beyond signing out. [ASSUMPTION: the least that serves one user per child.]

## MVP scope

In this stage: FR-8 to FR-15, in two parts. The recall Sheet (FR-8 to FR-11)
is built first, because it serves the child the stage is for. Users come
second (FR-12 to FR-15), because the app has one user until it is deployed.
[ASSUMPTION: this order.] No date is set.

Left for a later version: password reset, email verification, other ways to
sign in, several children under one user.

## Success metrics

[ASSUMPTION: both metrics are the coach's proposal; the owner has not
confirmed them.]

- SM-2. 生字詞 on a recall Sheet that the child cannot attempt because the
  prompt does not say what to write: he asks, or leaves blank one he knows.
  Now: not measured. Target: none, on the first recall Sheet used. It
  validates FR-8 to FR-11. It is read with SM-1: a prompt the child can
  follow is worth little if what the Sheet marked known is lost at school.
- SM-3. A user other than the owner finishes the loop (sign up, enter, print,
  mark) without the owner's help, and never sees a 生字詞 that is not theirs.
  Now: not measurable; one user. Target: one such user and no sighting, once
  the app is deployed. It validates FR-12 to FR-15.

## Change boundary

- Stays as stage 1 built it: the List (FR-1 to FR-3), picking a Batch (FR-4),
  the copy Sheet (FR-5), marking (FR-7).
- Changes: the pick and preview screens ask for the kind; a 生字詞 gains its
  hint; every screen asks for sign-in first.
- Added: signing up, signing in and out; each 生字詞 and Sheet knowing its
  user.
- Must not change: for the owner, a Sheet printed in stage 1 opens and marks
  as before, and the copy Sheet prints as it does now.

## Data and compliance

The app stores, for each user, an email address, a password hash and a
sign-in session, besides the List and the Sheets. It stores nothing about a
child beyond the List, as before (accepted by the owner, 2026-11-25).
[ASSUMPTION: nothing else is stored or sent: no mail, no usage data.]

## Decisions

Coach defaults of 2026-11-27, each tagged where it lands above. One entry
below is the owner's, dated.

- Sign-up stays open, anyone (the owner, 2026-11-29, confirming the
  assumption behind OQ-8).

- A recall Sheet prompts with pinyin plus an optional hint. It beat pinyin
  alone, which the brief had the owner accept and which cannot say which
  character when one pinyin matches many (stage-1 OQ-2).
- The hint lives on the 生字詞. It beat a hint typed on each Sheet, typed
  again every time.
- The app hides, in a hint, every character the Sheet asks for. It beat
  refusing such a hint, which sends the user back to retype.
- One user is one child's List. It beat one user per family that switches
  between children, which needs a record for each child and a switcher.
- Sign-in by email and password, as math-champion has it. It beat Google,
  which needs credentials only the owner can obtain.
- The recall Sheet is built before users. It beat users first, which would
  hold back the Sheet the child is waiting for.

## Open questions

All are the owner's to answer.

1. OQ-8. Resolved 2026-11-29: sign-up stays open, anyone (the owner
   confirmed the default of 2026-11-27). Needed before the app is deployed
   for others; blocks nothing in the build.
2. OQ-9. When a user forgets a password, who resets it? Until there is a mail
   service, the owner does it by hand. [ASSUMPTION: by hand, since the app
   sends no email.] Needed when a user outside the owner's family signs up;
   blocks nothing in the build.
3. OQ-10. May a recall Sheet also take 生字詞 already marked known, so that
   what a copy Sheet taught is tested? Until answered, no: picking stays as
   stage 1 has it (FR-4). [ASSUMPTION: not-known 生字詞 only.] Needed once the
   owner wants to test known 生字詞; blocks nothing in the build.
   **Update 2026-12-06 (phase 11):** yes, on the coach's default of
   2026-12-05 — the review behind 已會, stated to the owner before they
   ordered the phase and not opposed. A 默寫 Sheet takes a known 生字詞 once
   its review is due (three days after it became known, then 7, 14, 30), and
   the picker offers those as a 待複習 group, ticked by default. The owner
   has not answered OQ-10 in their own words; it stays theirs to veto.

Stage-1 OQ-2 and OQ-7 take the defaults above until the owner accepts them.
Stage-1 OQ-1 stayed open until the owner answered it on 2026-12-05
(「普教中，读得懂」; see there). Stage 1 gates the
recall Sheet on it; this PRD passes that gate on the default in FR-9 and
builds anyway, because a hint carries a 生字詞 whose pinyin the child cannot
read. The owner's answer tells whether hints are the exception or the rule.
Stage-1 OQ-4 was answered on 2026-12-23 (phase 16, 自由香港楷書; see there).
Stage-1 OQ-3 and OQ-6 stay open there and block nothing here.
