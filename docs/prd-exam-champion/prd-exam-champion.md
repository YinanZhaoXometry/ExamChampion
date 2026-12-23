---
title: "Exam Champion, first stage: remembering 生字詞"
template: prd
version: 1.1.0
description: "Requirements a team builds from, at any altitude."
not_for: "Deciding whether to build (`opportunity`) or writing down why (`brief`); a very simple project (`prd-light`); one feature for a coding agent (`agent-spec`); a regulated or contracted baseline (`srs`); what a business signs for when the builder is a separate party (`brd`)."
facilitation_order: [document-purpose, vision, users-and-journeys, glossary, features-and-requirements, rules?, non-goals, mvp-scope, success-metrics, quality-and-constraints?, change-boundary?, ai-behavior-and-evaluation?, experience-and-platform?, stakeholders-risks-and-rollout?, integrations-and-operations?, data-and-compliance?, api-contract-and-versioning?, slos-and-performance-budgets?, consumer-migration?, developer-experience?, hardware-and-deployment?, stories?, decisions?, open-questions]
guidance: guidance-planning
rubric: rubric-planning
status: final
created: "2026-11-25"
updated: "2026-11-27"
---

# Exam Champion, first stage: remembering 生字詞

## Table of Contents

- [Document purpose](#document-purpose): who reads this, where the inputs live
- [Vision](#vision): what this is, for whom, why now
- [Users and journeys](#users-and-journeys): the owner's session, UJ-1
- [Glossary](#glossary): 生字詞, List, 年級, known, Batch, Sheet
- [Features and requirements](#features-and-requirements): FR-1 to FR-7, FR-16, FR-17
- [Rules](#rules): RULE-1 to RULE-3
- [Non-goals](#non-goals): no screen for the child, 生字詞 only
- [MVP scope](#mvp-scope): first version, what could wait
- [Success metrics](#success-metrics): SM-1, stop rule
- [Decisions](#decisions): the owner's choices and what each beat
- [Open questions](#open-questions): OQ-1 to OQ-7

## Document purpose

Requirements for the first stage of Exam Champion, for the epics that build
it. It builds on the product brief, which says why to build it
(`docs/brief-exam-champion/brief-exam-champion.md`), and on the record of
what the owner said there (`docs/brief-exam-champion/.memlog.md`); neither
is repeated here. One owner builds and uses it, so this stays light.

## Vision

Exam Champion's first stage does one thing: help the owner's child, now in
Primary 3, remember 生字詞, the new Chinese he keeps meeting in his Chinese
study and does not know. He "lost points in this final exam" because of it
(owner, 2026-11-24).

The loop: the owner keeps the 生字詞 in one List, prints a Sheet of the ones
not known, and marks the Sheet after the child has written it (UJ-1).

## Users and journeys

The owner, the child's parent, runs the app. The child, in Primary 3, writes
on the printed Sheet and never uses the app. For now the owner is the only
user (owner, 2026-11-25: "暂时是我自己用"); a later version must support
multi-user login (owner, 2026-11-25: "后面应该要支持多用户登录", OQ-7).

UJ-1. The owner prints a Sheet and marks it. The owner picks a Batch from
the List: a few 生字詞 or any batch of them, any that are not known, and
chooses the kind of Sheet. The app compiles the Batch into a Sheet and the
owner prints it. The child writes on the paper. The owner then marks the
生字詞 the child still does not know; every other 生字詞 on the Sheet counts
as known. Next time the ones still not known are there to be picked again.
Realized by FR-1, FR-4, FR-5, FR-6 and FR-7.

UJ-2. The owner shows the child how a character is written (added
2026-12-22, phase 13). The owner types one or more characters and taps 查詢;
each comes back as a model character, large and bold in a 田字格, and the
child looks at it. With 自動加入字庫 on, each character is in the List from
then on. Realized by FR-16 and FR-17.

## Glossary

- **生字詞**: one character or word that the child is learning; the unit of
  everything below.
- **List**: every 生字詞 the owner has entered, each with its 年級 and its
  state.
- **年級**: the school grade a 生字詞 is filed under.
- **known, not known**: the state of a 生字詞, set as RULE-3 says.
- **Batch**: the 生字詞 picked for one Sheet.
- **Sheet**: the PDF compiled from a Batch, printed for the child to write
  on. A copy Sheet shows each 生字詞 to copy; a recall Sheet gives only the
  pinyin.

## Features and requirements

**Keep the List**

- FR-1. The owner can add a 生字詞 to the List and file it under a 年級, by
  hand — one at a time or pasted as a block. No photo recognition, no file
  import. (2026-12-22, phase 14: a 生字詞 typed in Simplified is stored in
  its Traditional form, and a duplicate is decided on that form — RULE-8.)
- FR-2. The owner can see the List grouped by 年級, each 生字詞 shown known
  or not known.
- FR-3. The owner can correct or remove a 生字詞.

**Pick a Batch**

- FR-4. The owner can pick into a Batch any 生字詞 that is not known; the
  not-known ones are visible while picking. The owner's example is 20.
  (2026-12-06, phase 11: on a 默寫 Sheet the owner can also pick a known
  生字詞 whose review is due — stage-2 OQ-10, on the coach's default; a 抄寫
  Sheet still takes the not-known ones only.) (2026-12-06, phase 12: one
  button, 一鍵選字, picks a saved number of them at once — the owner:
  「需要支持一键选择多个生字，比如15个，这个数量可以设置并且记忆在用户的个人
  设置中」; the number is the user's own, on 設定.)

**Make the Sheet**

- FR-5. The owner can have a Batch compiled into a Sheet with writing grids
  and Hanyu Pinyin for each 生字詞 on it, the pinyin filled in by the app and
  correctable before printing. (2026-12-06, phase 12: a 默寫 Sheet packs its
  words side by side, and each page draws its own 14mm margin — the owner:
  「预览练习纸的时候每个字之间间隔太大，点击打印以后也是」 and 「这个打印
  预览内容和纸张边缘之间没有任何margin」. 2026-12-23, phase 16: the model
  character a copy Sheet prints is set in 自由香港楷書, the Hong Kong forms of
  《常用字字形表》 — the owner: 「改成我上面说的这个支持香港字形的字体」;
  OQ-4.)
- FR-6. The owner can choose the kind of Sheet: copy or recall.

**Mark the result**

- FR-7. After a Sheet is done, the owner can mark the 生字詞 the child still
  does not know; every other 生字詞 on that Sheet becomes known. (2026-12-06,
  phase 12: the marking view shows the words several to a row; a Sheet can be
  deleted from the 批改 list — the owner: 「批改里面的字现在一个字一行太占位
  置」 and 「批改列表需要支持删除」 — and the list and the marking view link
  to the Sheet's preview, to look at it and print it again.)

**Look a character up** (added 2026-12-22, phase 13)

- FR-16. The owner can type one or more characters and see each one as a
  model character — large, bold, in a 田字格 — in the order typed, to show
  the child how it is written. The owner: 「你可以输入一个或者多个文字，
  点击查询。它会依次查询，把查询到的结果依次列在下面，用大字、方格里的粗体字
  显示。这个的目的是为了告诉孩子这个字是怎么写的」 (2026-12-22, phase 14: a
  character typed in Simplified shows in its Traditional form — the owner:
  「即使我查字的时候输入的是简体，但最终查询到的应该是对应的繁体字」;
  RULE-8). [ASSUMPTION: the
  coach's — a lookup displays and looks nothing up: no pinyin over the glyph
  (pinyin-pro reads a character on its own by frequency), no meaning, no
  stroke order; what is not a Chinese character is skipped and named; a
  character typed twice shows once; 50 characters at most per lookup.]
  (2026-12-23, phase 16: the model character is drawn in 自由香港楷書
  (Free HK Kai), whose glyphs follow 《常用字字形表》 — the owner: 「你帮我
  把字体改一下，改成我上面说的这个支持香港字形的字体」; OQ-4.)
- FR-17. A setting, on by default, files every looked-up character into the
  List as a 生字詞 of its own; the owner can switch it off and add by hand
  instead. The owner: 「我希望提供一个设置功能，可以默认将这个字加入到我的
  语文生词本里」. [ASSUMPTION: the coach's — the switch sits on the 查字
  screen, saved as it is flipped; a new 生字詞 is one character, 未會, filed
  under 我的年級; a character the List already has is left as it is.]
  (2026-12-22, phase 14: what is filed is the Traditional character, RULE-8.)

## Rules

- RULE-1. In this stage, the child never uses the app or looks at a screen
  for it. (2026-12-22, phase 13: one exception, by the owner's request —
  the child looks at 查字's model characters, FR-16, at the owner's side.
  The child still has no login and no practice on a screen.)
- RULE-2. All text the app shows and prints is Traditional Chinese.
  (2026-12-22, phase 14: of the user's own text too, which RULE-8 says.)
- RULE-3. Every 生字詞 is known or not known. It becomes known when a Sheet
  it is on is marked and the owner does not mark it; it becomes not known
  when the owner marks it — or when the owner sets it back by hand from the
  List (標回未會; added 2026-12-06, phase 11).
- RULE-7. A known 生字詞 returns for review on a 默寫 Sheet: three days
  after it became known, then 7, 14 and 30 days after each pass. A passed
  review moves it one step along; a failed one makes it not known.
  [Added 2026-12-06, phase 11. A coach default of 2026-12-05: stated to the
  owner before they ordered the phase and not opposed — not the owner's
  decision; the numbers are open to their veto.]
- RULE-8. Every 生字詞, every hint and every looked-up character is
  Traditional: text typed in Simplified is converted before it is stored or
  shown — read as words, to the Hong Kong form — and text already in
  Traditional is kept as typed. [Added 2026-12-22, phase 14; the owner:
  「始终记住，我加入字库的永远都是繁体字，以及展示给用户的也是繁体字」.
  Coach defaults of that day, open to the owner's veto: the Hong Kong
  standard forms for Simplified input; a character that is both scripts'
  glyph is read as Simplified; a short list of characters Hong Kong writes
  as themselves is never rewritten. What is already stored is not rewritten.]

## Non-goals

- No practice on a screen and no login for the child (owner, 2026-11-25).
  (查字, phase 13, is a display the child looks at, not practice: RULE-1's
  exception.)
- Nothing in this stage but remembering 生字詞: no other part of Chinese
  Language, no other subject (owner, 2026-11-25).
- No sound or speech, no Cantonese romanization, no stroke-order animation,
  no preloaded official character list, and nothing stored about the child
  beyond the List (accepted by the owner, 2026-11-25). (查字, phase 13,
  keeps these: it shows a glyph and looks nothing up — since phase 16,
  2026-12-23, the glyph of 自由香港楷書, not the device's own Kai.)

## MVP scope

In the first version: FR-1 to FR-5 and FR-7 — the copy kind of Sheet only.
The recall kind of Sheet (FR-6) ships in the version after (owner,
2026-11-25). No date is set. The version after is specified on 2026-11-27 in
`docs/prd-exam-champion-stage-2/prd-exam-champion-stage-2.md`.

## Success metrics

- SM-1. Marks lost at school on 生字詞 marked known on a Sheet. Now: not
  measured. Target: none, at the next 默書 (school dictation) or exam. It
  validates the loop, FR-1 to FR-7 (bar accepted by the owner, 2026-11-25).
  Stop rule: if such marks are lost in a number of school checks in a row,
  change the approach; the owner has not named the number (OQ-3).

## Decisions

- Two kinds of Sheet, copy and recall, the user choosing. It beat one kind
  only (owner, 2026-11-25).
- The child stays off screens and the owner prints. It beat practice on a
  screen (owner, 2026-11-25).
- This stage is remembering 生字詞 only. It beat starting wider (owner,
  2026-11-25).
- Build on what math-champion already has where it fits, so nothing is
  rebuilt from zero (owner, 2026-11-24).
- The recall kind of Sheet ships in the version after the first; OQ-1 and
  OQ-2 stay open (owner accepted the recommendation, 2026-11-25).

## Open questions

All are the owner's to answer.

1. OQ-1. Can this child read pinyin well enough for a recall Sheet? It
   depends on whether the school teaches Chinese in Putonghua or in Cantonese,
   which the owner has not said. Needed before the recall Sheet is built;
   blocks FR-6. Deferred by the owner on 2026-11-25. Still the owner's on
   2026-11-27: the stage-2 PRD (its FR-9, Open questions) passes this gate
   on a tagged default. **Answered 2026-12-05 by the owner** — asked
   「学校中文是普教中还是粵教中，孩子读得懂汉语拼音吗？」 they said
   「普教中，读得懂」: the school teaches Chinese in Putonghua and the child
   reads pinyin, so the recall Sheet's pinyin prompt stays as built.
   Recorded 2026-12-06 (phase 11).
2. OQ-2. On a recall Sheet, what tells the child which character to write
   when one pinyin matches many? Needed before the recall Sheet is built;
   blocks FR-6. Taken up on 2026-11-27 by the stage-2 PRD (its FR-9, FR-10),
   on a tagged default.
3. OQ-3. After how many school checks with marks lost on known 生字詞 does the
   owner stop? Needed before the first Sheet is used; blocks SM-1.
4. OQ-4. Which Hong Kong glyph forms must the printed Sheet and the entered
   生字詞 follow? Needed before 生字詞 are first entered and the Sheet layout
   is designed; blocks FR-1 and FR-5. Deferred by the owner on 2026-11-25.
   **Answered 2026-12-23 by the owner** — 「现在有些文字，它的展示和香港常用
   的字形表里面的要求不太一样，比如说"赵"的"赵"字。你帮我把字体改一下，改成
   我上面说的这个支持香港字形的字体」, naming 「自由香港楷书（Free HK Kai）」:
   the Hong Kong forms of 《常用字字形表》, through that font's glyphs, for
   the model character on 查字 and on a copy Sheet. Recorded 2026-12-23
   (phase 16).
5. OQ-5. Resolved 2026-11-25: the recall kind of Sheet ships in the version
   after the first (Decisions).
6. OQ-6. Why build this rather than use an existing app, and how does the
   child practise at home now? Blocks nothing. Deferred by the owner on
   2026-11-25.
7. OQ-7. Multi-user login: which users, and in what form — one login per
   family, or one per child, the parent operating it; and must families see
   only their own List? The owner stated the direction on 2026-11-25:
   "后面应该要支持多用户登录". Needed before accounts are designed in that
   later version; the first version stays single-user and blocks nothing in
   it. Taken up on 2026-11-27 by the stage-2 PRD (its FR-12 to FR-15), on
   tagged defaults.
