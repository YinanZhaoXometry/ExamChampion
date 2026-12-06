# Issue 01: the home page leads with 列印練習

Status: done

- [x] `src/features/print/pick.ts`: `pickForPrint(items, limit)` — unmastered
      and available only; attempted first, then the rest; oldest added first
      in each group; capped at `PRINT_SESSION_MAX_QUESTIONS`, which moves
      here from `actions.ts`
- [x] `pick.test.ts` beside it, written first (red: module missing; then 8
      green)
- [x] `src/features/print/lead-card.tsx`: `PrintLeadCard` — the count, the
      5／10／全部 choice, 生成列印練習 → the session page; the two empty
      states
- [x] `src/app/math/(user)/page.tsx`: the card between the goal hero and
      為你推薦, fed from the default 學習本; `createSession` passed to it as a
      prop, the way `curateStudyBook` is; the 學習本 entry card's copy names
      列印

Notes, 2026-12-06: the home page reads the default 學習本 with `getDefaultBook`
(the reader that returns null), not `getOrCreateDefaultBook` as the spec
first said — a first visit to the home page does not create an empty 學習本
row; no book reads as the empty state. The card takes the picked ids as a
prop and slices them to the chosen count; `createSession` still checks each
id. Sizes above the printable count are not offered (fewer than 5 questions:
one button, all of them). The screen is checked in epic 3 issue 08.
