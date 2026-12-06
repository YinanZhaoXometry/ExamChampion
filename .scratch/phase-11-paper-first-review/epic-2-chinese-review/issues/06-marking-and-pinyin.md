# Issue 06: marking moves each word along the review

Status: ready-for-agent

- [ ] `src/features/sheet/marking.ts`: `nextReviewState(prev, tapped, now)`
      — tapped → 未會 and cleared; untapped and 未會 → 已會, first review in
      three days; untapped and 已會 → one review passed (`marking.test.ts`
      extended first)
- [ ] `src/features/sheet/actions.ts`: `completeMarking` reads each word's
      review fields and writes its next state, grouped so words with the same
      outcome share one statement
- [ ] `updateSessionItemPinyin` saves the reading to the 生字詞 too, in one
      transaction with the Sheet item
- [ ] `src/features/sheet/marking-view.tsx`: 再印一張 beside 返回字庫 once a
      Sheet is marked
