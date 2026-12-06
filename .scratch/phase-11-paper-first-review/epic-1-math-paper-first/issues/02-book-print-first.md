# Issue 02: the 學習本 detail pane prints first

Status: ready-for-agent

- [ ] `src/app/math/(user)/book/page.tsx`: the detail pane's action block —
      「🖨️ 列印這一題」 primary (`QuickPrintButton`, with a `primary` prop),
      「想在屏幕上練？⚡ 單題死磕（AI 變式題）」 a secondary link under it
- [ ] `src/features/print/components.tsx`: `QuickPrintButton` takes
      `primary`; `PrintQuestionPicker`'s 全選未掌握 selects at most 100
