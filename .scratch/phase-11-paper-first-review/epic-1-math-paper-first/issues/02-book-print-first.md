# Issue 02: the 學習本 detail pane prints first

Status: done

- [x] `src/app/math/(user)/book/page.tsx`: the detail pane's action block —
      「🖨️ 列印這一題」 primary (`QuickPrintButton`, with a `primary` prop),
      「想在屏幕上練？⚡ 單題死磕（AI 變式題）」 a secondary link under it
- [x] `src/features/print/components.tsx`: `QuickPrintButton` takes
      `primary`; `PrintQuestionPicker`'s 全選未掌握 selects at most 100
- [x] `createSession`'s cap of 100 now refuses in Chinese
      (「一次最多列印 100 題」) instead of zod's English line — the 學習本's
      own checkboxes can still tick more than 100 by hand

Notes, 2026-12-06: the picker's label counts what the click will tick (100
when there are more) and its title says so. The screens are checked in epic 3
issue 08.
