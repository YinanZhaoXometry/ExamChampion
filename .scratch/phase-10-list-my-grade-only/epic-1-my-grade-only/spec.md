# Spec: 字庫 follows 我的年級, no grade filter (Phase 10)

The owner's request of 2026-12-03, verbatim:

「另外关于字库我不需要一个按照年级筛选的东西，我只需要设置我是几年级
的学生即可，然后就会展示我这个年级的生字，年级应该是在设置里设置的
内容，作为用户信息」

Phase 8 issue 01 shipped 我的年級 as the List's *default filter* — the
grade pills (全部/小一…小六) and a second grade select in the 字庫's header
stayed. This phase takes the owner's clarification: the grade is user
information, set once in 設定, and the 字庫 simply follows it.

## Decisions

- **Where the setting lives:** where it already lives — `user_settings.grade`
  (user info, one per user), written through the transitions engine's
  `updateGuidance` and edited on the 設定 screen (`/math/settings`, the
  app's one settings screen, which already shows the 年級 select). No new
  screen; the duplicate select in the 字庫 header goes.
- **What the 字庫 shows:** 我的年級's 生字詞 only, when it names a primary
  grade (P1–P6 → p1–p6, `vocabGradeFor`). Unset or a secondary grade
  (S1–S6) shows all six sections as before, under a prompt linking to
  設定 — the 語文 user still finds the place.
- **What leaves the 字庫:** the 年級 pill row and the header select. The
  狀態 row (未會/已會) stays: it is the marking workflow's, not the
  grade's. `?grade=` stops meaning anything on /list.
- **Untouched:** /print keeps opening the picker on 我的年級 (an action
  default, not a filter); 設定 keeps its math knobs beside the grade.
