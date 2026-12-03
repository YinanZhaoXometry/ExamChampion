# Issue 02: verify

Status: done

- [x] `pnpm test` 178 passed (the phase-8 grade-filter cases went with the
      filter; the 我的年級-vs-`?grade=` cases replaced them), typecheck,
      lint, `pnpm build` all exit 0
- [x] Browser, dev user (settings.grade P3): /list reads 字庫 · 小三, one
      小三 section (5 詞), 狀態 pills alone — 全部 → /list, 未會 →
      /list?state=not_known, still 小三 only
- [x] 設定 clears the grade (未設定年級 → 已儲存設定): /list shows the
      前往設定 prompt card and all six sections; a stale /list?grade=p2
      changes nothing (no filter resurrection)
- [x] 設定 restores P3 (left as found, the dev database is shared);
      header has no grade select anymore

Notes, 2026-12-03: verified on the phase worktree's dev server (port 3010).
