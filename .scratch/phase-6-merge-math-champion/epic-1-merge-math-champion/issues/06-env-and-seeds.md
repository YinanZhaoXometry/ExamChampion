# 06: env

Status: done (2026-11-30)

Owner's decision, verbatim (2026-11-30): "现在都没有线上数据，但是如果
math-champion的env写入了一些环境变量可以顺便移植过来".

## What was done

- `src/env.ts`: the union. `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, the
  five `R2_*` and `AI_API_KEY` optional; `AI_BASE_URL`, `AI_VISION_MODEL`,
  `AI_TEXT_MODEL` with math-champion's defaults. So the app boots without
  them and 語文 never reads them.
- `src/lib/storage/index.ts` and `src/lib/ai/index.ts` refuse with a clear
  message where a missing key is first needed.
- `.env.example`: the new keys, commented, with placeholders.
- The eleven values appended to `.env.local` in this worktree and in the
  main checkout, under one dated comment; `DATABASE_URL` and
  `BETTER_AUTH_*` untouched. (This worktree's copy points at
  `exam_champion_p6`.)
- AGENTS.md §State truth: thirteen rows.

## Comments

- `BETTER_AUTH_URL` was not ported: math-champion's value is its own origin,
  and this repo leaves the key out in dev.
