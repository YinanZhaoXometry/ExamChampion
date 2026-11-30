# 02: the Sheet's tables renamed `sheets` / `sheet_items`

Status: done (2026-11-30)

## Why

Both apps had a `print_sessions` / `print_session_items` pair with different
columns. The glossary calls this app's thing a Sheet, so its tables take
that name and math-champion's keep theirs.

## What was done

- `src/features/sheet/schema.ts`, `actions.ts`, `queries.ts`,
  `scripts/seed-sheet.ts`, `scripts/claim-legacy.ts`: `printSessions` →
  `sheets`, `printSessionItems` → `sheetItems`; the raw SQL in claim-legacy
  follows.
- `0007_sheet_tables.sql`: `ALTER TABLE … RENAME`, constraints and the unique
  index renamed to what a fresh install gives; no row is copied.
- Snapshot: drizzle-kit cannot answer a rename prompt without a TTY, so it
  was generated in two steps (old names added beside the new, then removed)
  and the second snapshot kept as `meta/0007_snapshot.json` with `prevId`
  pointing at 0006.

## Verification

Applied to the database copy: sheets=3, sheet_items=6 before and after;
`pnpm db:generate` says no changes; the preview `/print/[id]` and the
marking view answer 200.

## Comments

- A first, too-wide route rewrite touched these files by mistake and was
  reverted before anything was staged (see issue 05).
