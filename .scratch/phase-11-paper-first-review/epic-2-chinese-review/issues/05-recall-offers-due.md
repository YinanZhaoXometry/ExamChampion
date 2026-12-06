# Issue 05: a 默寫 Sheet takes the words due for review

Status: ready-for-agent

- [ ] `src/features/sheet/pinyin.ts`: `planSession` takes the kind and the
      time — a 未會 word joins any Sheet, a 已會 word only a recall Sheet and
      only when due (`pinyin.test.ts` extended first)
- [ ] `src/features/list/queries.ts`: the words due for review
- [ ] `src/app/print/page.tsx`, `src/features/sheet/picker.tsx`: a 「待複習」
      group above the grades when 練習種類 is 默寫, ticked by default; gone
      with 抄寫
- [ ] `src/features/sheet/actions.ts`: `createPrintSession` reads the new
      columns and uses a 生字詞's `pinyin` when it has one
