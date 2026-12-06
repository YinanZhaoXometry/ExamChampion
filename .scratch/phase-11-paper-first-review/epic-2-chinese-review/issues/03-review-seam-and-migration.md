# Issue 03: four columns on 生字詞, migration 0010, the review seam

Status: done

- [x] `src/features/list/review.ts` and `review.test.ts` (written first:
      red on the missing module, then 13 green)
- [x] `src/features/list/schema.ts`: `knownAt`, `reviewLevel`,
      `nextReviewAt`, `pinyin` on `shengzi`
- [x] migration 0010 from `pnpm db:generate --name review_stage`, then one
      hand-added statement: a 生字詞 already 已會 gets `knownAt` = its
      `updatedAt` and a first review three days after it
- [x] the migration applied to the local database only (11 migrations; two
      dev rows made 已會 first, to watch the backfill: the one touched five
      days ago is 待複習, the one touched today is 已會 until 12-09)

Notes, 2026-12-06: `updatedAt` is the day the row was last touched, not
strictly the day it was marked — the closest record there is, and the
migration's comment says so. A 已會 word older than three days (all of
production's) is due at once: it shows 待複習 and joins the next 默寫
Sheet. The coach's intervals are pinned by the test, so changing them is a
seen decision.
