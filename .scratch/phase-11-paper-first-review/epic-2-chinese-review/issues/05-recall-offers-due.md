# Issue 05: a 默寫 Sheet takes the words due for review

Status: done

- [x] `src/features/sheet/pinyin.ts`: `planSession` takes the kind and the
      time — a 未會 word joins any Sheet, a 已會 word only a recall Sheet and
      only when due (`pinyin.test.ts` extended first: 3 red, then 15 green)
- [x] `src/features/list/queries.ts`: `listDueForReviewShengzi(userId, now)`
- [x] `src/app/print/page.tsx`, `src/features/sheet/picker.tsx`: a 「待複習」
      group above the grades when 練習種類 is 默寫, ticked by default; gone
      with 抄寫 — and the picked ones with it, since a 抄寫 Sheet cannot take
      a 已會 word
- [x] `src/features/sheet/actions.ts`: `createPrintSession` reads the new
      columns and uses a 生字詞's `pinyin` when it has one

Notes, 2026-12-06: with nothing left to copy and a word due, the picker
opens on 默寫 (the only Sheet there is to make); under 抄寫 a line says how
many words wait for review. The two sections share one `PickerSection`; a
row under 待複習 still wears its 年級 chip. `isDueForReview` now takes any
row carrying the state and the due time. Checked in a browser in epic 3
issue 08.
