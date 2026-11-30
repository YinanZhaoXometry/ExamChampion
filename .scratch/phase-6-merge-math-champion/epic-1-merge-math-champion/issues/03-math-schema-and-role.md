# 03: `user.role` and the 數學 tables

Status: done (2026-11-30)

## What was done

- `src/features/auth/schema.ts`: `role` (text, 'user' | 'admin', default
  'user').
- `src/db/schema.ts`: the eight 數學 schemas exported beside the three.
- `src/features/bank/schema.ts` imports `user` from
  `@/features/auth/schema`, not the auth instance's index (that import
  loaded the auth instance while drizzle-kit read the schema, and the
  circular import left `user` undefined).
- `0008_math_champion.sql` (generated): `ALTER TABLE "user" ADD COLUMN
  "role"`, sixteen tables, their indexes and foreign keys; no drop.

## Verification

Applied to the database copy: 24 tables, `user.role` present with its
default; `pnpm db:generate` says no changes.
