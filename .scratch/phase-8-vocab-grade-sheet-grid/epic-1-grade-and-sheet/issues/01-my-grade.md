# 01: 我的年級

**What to build:** the student's grade becomes a first-class setting on the
語文 side: a 我的年級 select in the 字庫 header (未設定 + 小一…小六), saved
through `transitions.updateGuidance` (the `/math/settings` write path); the
List with no `?grade` defaults to it (an explicit `?grade=all` still shows
everything); the entry dialogs open on it (fallback `p3`); the print picker
pins the grade's section to the top.

Spec: [spec.md](../spec.md) (Implementation decisions, first bullet).

**Status:** done

- [x] `vocabGradeFor` maps P1–P6 → p1–p6 and everything else (S1–S6, unset,
      garbage) → null, with tests
- [x] `resolveFilters` applies the default only when the param is absent or
      invalid; `?grade=all` wins; `filterHref` can pin `grade=all` in the URL
      so 全部 survives a default, with tests
- [x] the 字庫 header offers 我的年級; a change saves and the page reflects it;
      a failed save says so and keeps the choice
- [x] AddSingle/PasteBatch dialogs open on the user's grade (p3 fallback)
- [x] the print picker shows the user's grade section first
- [x] typecheck, lint and the unit tests pass

- 2026-12-03, done by the agent session in the worktree. Verified on the dev
  server signed in as the dev user: picking 小三 saves through updateGuidance,
  `/list` then defaults to it (the 全部 pill links `?grade=all` and the state
  pills carry `grade=p3`), the entry dialog opens on 小三, and a 小五 word
  (誠實) added afterwards is hidden on the default view and shows under
  `?grade=all`. The picker shows 小三 first. S-level grades read as 未設定 in
  the select without being erased until the user picks one.
