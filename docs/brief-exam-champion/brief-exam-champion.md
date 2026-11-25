---
title: "Exam Champion"
template: brief
version: 1.1.0
description: "Why to build a product, or pitching it, in a page or two."
not_for: "Committed work that needs requirements (`prd`); a formal funding decision on cost and return (`business-case`); testing a problem before any solution exists (`opportunity`)."
paced: true
facilitation_order: [problem, solution, what-makes-it-different, who-it-serves, success-criteria, scope, the-ask?, vision?, executive-summary]
guidance: guidance-planning
rubric: rubric-planning
view: "/Users/zhaoyinan/Projects/Personal/exam-champion/.agents/skills/bmad-agent-analyst/assets/brief-view.html"
html_view: always
status: final
created: "2026-11-24"
updated: "2026-11-25"
---

# Exam Champion

## Table of Contents

- [Executive summary](#executive-summary): what this is, who it is for, why now
- [Problem](#problem): marks lost, 生字詞 not remembered
- [Solution](#solution): batches, PDF practice sheet, printing, marking
- [What makes it different](#what-makes-it-different): printing is not by itself the difference
- [Who it serves](#who-it-serves): the owner and the child in Primary 3
- [Success criteria](#success-criteria): marks lost at school, stop rule
- [Scope](#scope): first-stage boundary, non-goals, math-champion
- [Vision](#vision): other subjects
- [Assumptions](#assumptions): what the coach inferred, not yet confirmed
- [Open questions](#open-questions): existing apps, success bar, pinyin, glyph forms, practice at home

## Executive summary

Exam Champion is a web app for Hong Kong primary-school Chinese. Its first
stage does one thing: help the owner's child, now in Primary 3, remember
生字詞, the new Chinese he keeps meeting in his Chinese study and does not
know. He "lost points in this final exam" because of it (owner, 2026-11-24).

The owner keeps those 生字詞 in one list, grouped by 年級 (grade). For a
practice session the owner picks a batch of them, and the app compiles it
into a PDF practice sheet with writing grids and Hanyu Pinyin. The sheet
either shows each one to copy, or gives only the pinyin so the child writes
from memory. The owner prints it and the child writes on paper: the child
never uses the app or looks at a screen for it. When the sheet is done, the
owner marks the 生字詞 still not known. The rest count as known, and the
ones still not known can be picked again.

Beyond this stage the owner wants Exam Champion to cover all Hong Kong
primary school subjects.

## Problem

The owner's child, now in Primary 3, "always has some new chinese he does not
know, therefore, he lost points in this final exam" (owner, 2026-11-24). The
first stage exists to fix that one thing: remembering 生字詞 (owner,
2026-11-25; Assumptions, A1).

## Solution

A web app, in Traditional Chinese, that turns the 生字詞 the child does not
yet know into writing practice on paper.

- The owner keeps the 生字詞 in one list, grouped by 年級 (grade).
- For a practice session the owner picks a batch of a few 生字詞, or any batch
  of them (the owner's example is 20). Any 生字詞 that is not yet known can
  be picked (owner, 2026-11-24 and 2026-11-25).
- The app compiles the batch into a PDF with Chinese writing grids and Hanyu
  Pinyin. The user chooses between two kinds of sheet: one that shows each
  生字詞 to copy, or one that gives only the pinyin and has the child write
  from memory (owner, 2026-11-25; Open questions, 3).
- The owner prints the sheet and the child writes on paper. The child does
  not use the app or look at a screen for it (owner, 2026-11-25).
- When the sheet is done, the owner marks the 生字詞 the child still does not
  know; every other 生字詞 on the sheet counts as known (owner, 2026-11-25).

## What makes it different

The child never uses the app and never looks at a screen for it. The owner
picks the batch, prints the sheet and marks the result (owner, 2026-11-25).
Printing is not by itself the difference: 默書啦喂 prints practice sheets too
(Open questions, 1; Assumptions, A2).

## Who it serves

The owner, the child's parent, enters the 生字詞, picks the batches, prints the
sheets and marks the results (owner, 2026-11-24 and 2026-11-25).

The child is in Primary 3 (小三) now (owner, 2026-11-25), practises on paper
and never uses the app.

## Success criteria

The coach's proposal, not yet accepted by the owner (Assumptions, A4).

- At the next 默書 (school dictation) or exam at school, the child loses no
  marks on a 生字詞 already marked known on a sheet. Checked against the
  graded school paper.
- Stop rule: 生字詞 marked known on a sheet still lose marks at school, in a
  number of consecutive 默書 or exams. The owner has not yet named that
  number (Open questions, 2).

## Scope

In the first stage, the Solution above and nothing else: 语文 (Chinese
Language) only, and within it only remembering 生字詞 (owner, 2026-11-25);
Traditional Chinese throughout (owner, 2026-11-24).

Out of the first stage (Assumptions, A5):

- Anything the child does on a screen: no on-screen practice and no login for
  the child (owner, 2026-11-25).
- Other subjects: only 语文 is set up so far (owner, 2026-11-24).

To avoid reinventing the wheel, the owner asked to learn from math-champion
(owner, 2026-11-24) and to practise with "那个打印模式" (owner, 2026-11-25;
Assumptions, A6).

## Vision

Beyond this stage the owner's stated aim is learning across all Hong Kong
primary school subjects; only 语文 (Chinese Language) is set up so far (owner,
2026-11-24; confirmed 2026-11-25).

## Assumptions

What the coach inferred. The owner has confirmed none of it.

- **A1 (Problem).** 生字詞 covers multi-character words as well as single
  characters.
- **A2 (What makes it different).** The advantage is ownership and focus: the
  list holds exactly this child's 生字詞 grouped by 年級, and any 生字詞 still
  not known can be picked again without anyone having to remember it.
- **A3 (Who it serves).** Nobody else uses the app, and the stakes are
  personal use: no audience beyond the owner's own family is stated.
- **A4 (Success criteria).** Both criteria are the coach's, and the stop rule
  has no number.
- **A5 (Scope).** The first stage also leaves out sound or speech, Cantonese
  romanization, stroke-order animation, import from files, a preloaded
  official character list and accounts for other families.
- **A6 (Scope).** "那个打印模式" is the print mode of math-champion, which
  already has batch selection, a printed session and marking; the build
  reuses them.

## Open questions

The owner's to answer. Each says when to revisit.

1. **Why build this rather than use an existing app** (What makes it
   different). 默書啦喂, a Hong Kong dictation app, already prints practice
   sheets with 田字格, 粵拼 and 普通話拼音 and can show only the items marked
   未掌握
   ([App Store listing, read 2026-11-25](https://apps.apple.com/hk/app/id6753712775)).
   Deferred by the owner on 2026-11-25. Revisit when the owner raises it.
2. **What would show it is working, and what would make the owner stop**
   (Success criteria). The owner has named no bar or stop rule. Revisit
   before the first sheet is used.
3. **Whether pinyin alone is a usable prompt for this child** (Solution). It
   depends on whether the school teaches Chinese in Putonghua or in Cantonese
   (普教中 or 粵教中), which the owner has not said; Hanyu Pinyin belongs to the
   separate Putonghua subject (普通話科課程指引, 2017). Deferred by the owner on
   2026-11-25. Revisit when the recall sheet is specified.
4. **Hong Kong glyph forms** (Solution). The reference for Hong Kong schools
   is 《常用字字形表》, whose forms differ from Taiwan's. Deferred by the owner
   on 2026-11-25. Revisit when characters are first entered and the sheet
   layout is designed.
5. **How the child practises at home now** (Problem, What makes it
   different). Asked three times on 2026-11-25 and not answered. Revisit when
   the owner raises it.
