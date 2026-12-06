# Issue 06: marking moves each word along the review

Status: done

- [x] `src/features/sheet/marking.ts`: `nextReviewState(prev, tapped, now)`
      — tapped → 未會 and cleared; untapped and 未會 → 已會, first review in
      three days; untapped and 已會 → one review passed (`marking.test.ts`
      extended first: 4 red, then 10 green)
- [x] `src/features/sheet/actions.ts`: `completeMarking` reads each word's
      review fields — inside the transaction, by id and by the snapshot text
      — and writes its next state, grouped so words with the same outcome
      share one statement (`knownAt` is written only where it changes)
- [x] `updateSessionItemPinyin` saves the reading to the 生字詞 too, in one
      transaction with the Sheet item
- [x] `src/features/sheet/marking-view.tsx`: 再印一張 beside 返回字庫 once a
      Sheet is marked

Notes, 2026-12-06: one decision the issue did not list. Marking is no longer
idempotent by nature — a second run would move a reviewed word along again —
so `completeMarking` now refuses a Sheet that is already marked
(`already_marked`) and the view answers it with a refresh. A word named twice
on one Sheet (an item with its id, another with its text) is written once,
as its tapped item says. Checked in a browser in epic 3 issue 08.
