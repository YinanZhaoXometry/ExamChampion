# Issue 06: marking moves each word along the review

Status: done

- [x] `src/features/sheet/marking.ts`: `nextReviewState(prev, tapped, now,
      kind)` — tapped → 未會 and cleared, on either kind; untapped and 未會 →
      已會, first review in three days; untapped and 已會 → one review passed
      on a 默寫 Sheet when it was due, otherwise the word handed back as it
      is (`marking.test.ts` extended first: 4 red, then 12 green)
- [x] `src/features/sheet/actions.ts`: `completeMarking` reads each word's
      review fields — inside the transaction, under a lock on the Sheet's
      row, by id and by the snapshot text — and writes its next state,
      grouped so words with the same outcome share one statement (`knownAt`
      is written only where it changes; a word that changes is not written)
- [x] `updateSessionItemPinyin` saves the reading to the 生字詞 too, in one
      transaction with the Sheet item — only while the 生字詞 still carries
      the item's text
- [x] `src/features/sheet/marking-view.tsx`: 再印一張 beside 返回字庫 once a
      Sheet is marked

Notes, 2026-12-06: one decision the issue did not list. Marking is no longer
idempotent by nature — a second run would move a reviewed word along again —
so `completeMarking` refuses a Sheet that is already marked (`already_marked`),
under `for update` on the Sheet's row so that two runs queue up; the view
answers it with a refresh. A word named twice on one Sheet (an item with its
id, another with its text) is written once, as its tapped item says.

Notes, 2026-12-06, issue 08's review pass — three findings, fixed and walked
again in a browser:

1. **A review was passed too easily.** An untapped 已會 word passed one on
   any Sheet and at any time. A word on two open copy Sheets (batches may
   overlap) skipped its first 默寫 check; one on two open 默寫 Sheets passed
   twice. Now a review passes only on a 默寫 Sheet and only when due.
2. **The already-marked check raced.** It read the Sheet's status outside
   the transaction. The row is now locked (`for update`) for the whole
   marking.
3. **A corrected reading outlived its text.** The pinyin was written onto
   the 生字詞 even when that word had been re-worded since the Sheet was
   printed, and it stayed after a later re-wording. The write-back now
   requires the 生字詞 to still carry the item's text, and `updateShengzi`
   clears the reading when the text changes.
