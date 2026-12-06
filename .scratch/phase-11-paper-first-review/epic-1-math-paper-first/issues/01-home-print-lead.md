# Issue 01: the home page leads with 列印練習

Status: ready-for-agent

- [ ] `src/features/print/pick.ts`: `pickForPrint(items, limit)` — unmastered
      and available only; attempted first, then the rest; oldest added first
      in each group; capped at `PRINT_SESSION_MAX_QUESTIONS`, which moves
      here from `actions.ts`
- [ ] `pick.test.ts` beside it, written first
- [ ] `src/features/print/lead-card.tsx`: `PrintLeadCard` — the count, the
      5／10／全部 choice, 生成列印練習 → the session page; the two empty
      states
- [ ] `src/app/math/(user)/page.tsx`: the card between the goal hero and
      為你推薦, fed from the default 學習本; `createSession` passed to it as a
      prop, the way `curateStudyBook` is; the 學習本 entry card's copy names
      列印
