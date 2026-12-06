# Issue 03: four columns on 生字詞, migration 0010, the review seam

Status: ready-for-agent

- [ ] `src/features/list/review.ts` and `review.test.ts` (written first):
      `REVIEW_INTERVALS_DAYS`, `reviewAfterMarkedKnown`, `reviewAfterNotKnown`,
      `reviewAfterPassed`, `isDueForReview`, `displayState`
- [ ] `src/features/list/schema.ts`: `knownAt`, `reviewLevel`,
      `nextReviewAt`, `pinyin` on `shengzi`
- [ ] migration 0010 from `pnpm db:generate`, then one hand-added statement:
      a 生字詞 already 已會 gets `knownAt` = its `updatedAt` and a first
      review three days after it
- [ ] the migration applied to the local database only
