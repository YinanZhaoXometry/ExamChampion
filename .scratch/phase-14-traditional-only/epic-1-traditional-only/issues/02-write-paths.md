# Issue 02: every write path converts

Status: done

Blocked by: 01

- [x] `src/features/list/entries.ts` (+ tests, changed first): a 生字詞's
      text in `validateSingleEntry`, `validateEditEntry` and
      `planBatchInsert` (token by token), and a hint in `validateHint`, go
      through `toTraditional` before the trim, the cap and the duplicate
      check — so a duplicate is decided on the Traditional text
- [x] `src/features/lookup/lookup.ts` (+ tests): the typed text is converted
      whole before it is split into characters; repeats collapse after it
- [x] the server actions unchanged: the Sheet preview's hint already runs the
      list's `validateHint`; `insertShengziRows` receives characters that
      went through the seam (`addLookedUp` parses what a client sends
      through `parseLookup` again, so that path converts too)
- [x] `src/features/list/components.tsx` imports `parseTokens` from
      `./tokens` — the one client import that had to move
