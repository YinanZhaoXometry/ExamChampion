# Epic 1: merge math-champion into exam-champion (Phase 6)

Status: built and merged to `main` 2026-11-30; every slice done.

| # | Slice | Depends on | Parallelizable | Status |
| --- | --- | --- | --- | --- |
| 1 | The merge and its conflicts | — | — | ✅ done |
| 2 | Sheet tables renamed `sheets` / `sheet_items` | 1 | with 3, 5, 6 | ✅ done |
| 3 | `user.role` and the 數學 tables (migration 0008) | 2 (journal order) | — | ✅ done |
| 4 | One sign-in: Google, role, no IP; the login card | 1, 3 | — | ✅ done |
| 5 | The 數學 screens under `/math`; proxy; the links between subjects | 1 | with 2, 6 | ✅ done |
| 6 | env: optional keys, checks at use, values ported | 1 | with 2, 5 | ✅ done |
| 7 | Docs, this tracker, verification | 1–6 | — | ✅ done |

One Epic in this Phase; no BMad epic (docs/agents/issue-tracker.md).

## Notes

- math-champion's working tree came in as one commit of its own; that repo
  was not written to.
- Left for the owner: the "Math Champion" strings inside two 數學 screens,
  and where sign-in lands.
