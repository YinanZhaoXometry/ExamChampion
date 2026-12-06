# AD-1: 數學 leads on paper

- **Status:** accepted
- **Date:** 2026-12-05 (the owner's answer); recorded 2026-12-06 (phase 11)
- **Decided by:** the owner

## Context

The app's two halves were built the opposite way round, and nobody had
chosen that.

語文 was built for a parent who keeps the child off screens: the parent
prints a Sheet, the child writes on paper, the parent marks it (stage-1 PRD
RULE-1; the owner, 2026-11-25: 「我需要避免让小孩看屏幕，我会打印给孩子来写」).

數學 came in from math-champion (phase 6) with the screen as its main route:
the student practises on screen and reports 對 or 錯 under the parent's
management (數學 PRD, A8). `/math` led with 為你推薦 → 學習本 →「⚡ 單題死磕」;
paper — Print Sessions, 列印練習 — was one entry among several, reached only
by finding it. The app shell's spine (stage 3, 2026-12-01) recorded that
split as a premise: on 語文 screens the parent sits at the screen, on 數學
screens the student.

The gap review of 2026-12-05, ordered by the owner because 「我感觉我的理解跟
我的实际需求与实际做出来的有差距」, put the choice to them.

## Decision

Asked 「數學这一半，你想要的主干是哪一条？」, the owner chose 「紙上为主」—
the option described to them as: 跟語文一致：首頁和學習本以「生成列印練習」为主入口，孩子只写纸、家长批改；屏幕练习（單題死磕）降为可选。

數學's main route is paper, the same as 語文's: the parent prints, the child
writes on paper, the parent grades. The screen route stays, as the optional
one.

## Consequences

- `/math` leads with a 列印練習 card, between the goal hero and 為你推薦. It
  offers the 學習本's questions that are available and not yet 消滅, and makes
  the Print Session in one click (`src/features/print/lead-card.tsx`).
- The 學習本's detail pane prints first: 「🖨️ 列印這一題」 is the primary
  action, 「想在屏幕上練？⚡ 單題死磕（AI 變式題）」 the secondary link.
- Nothing on the screen route is removed: the practice page, its AI Variants,
  the self-reported 對／錯 and the grading flow stand as they were.
- The stage-3 spine's sentence 「On 數學 screens it is the student」 describes
  the optional route now, not the default (a dated note sits beside it).
- Built as phase 11 (`.scratch/phase-11-paper-first-review/`, epic 1), on the
  owner's order of 2026-12-06.

Coach defaults under this decision, open to the owner's veto (the owner
named none of them): 10 questions on the card by default (5, 10 or 全部);
`pickForPrint`'s order — questions already attempted and not yet 消滅 first,
then the oldest added first; the card's two empty states.

Left as found by the gap review, not ordered by the owner: 為你推薦 offers
public questions only; 我的年級 is set on `/math/settings`, the 數學 settings
screen; 批量重練 is not built; the AI features need `AI_API_KEY`; the Traffic
Lights are told by colour alone.
