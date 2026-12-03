# Issue 01: the List shows 我的年級 only

Status: done

- [x] `filters.ts`: grade leaves the URL filters — `resolveFilters` takes
      我的年級 as the grade (no `?grade=` reading, no pinAll);
      `FILTER_GROUPS` keeps 狀態 alone; `filterHref` writes state only
- [x] `view.ts`: `groupByGrade(rows, grades?)` — the page passes just
      我的年級 when it is set, all six otherwise
- [x] `page.tsx`: no `MyGradeSelect` in the header, no 年級 pills; title
      reads 字庫 · 小三 when set; a prompt card links to 設定 when unset
- [x] `components.tsx`: `MyGradeSelect` deleted (grade is edited in 設定)
- [x] tests updated: filters.test.ts (grade param ignored), view.test.ts
      (one-grade sections)

Notes, 2026-12-03: done in the phase worktree. The entry dialogs keep
opening on 我的年級 ?? DEFAULT_GRADE; the 狀態 pills and their hrefs keep
working (`?state=`).
