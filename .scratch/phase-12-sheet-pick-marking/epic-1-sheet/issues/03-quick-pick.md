# Issue 03: 一鍵選字 — the saved count on 設定, the button on the picker

Status: done

- [x] `src/features/settings/schema.ts`: `sheet_pick_count` on
      `user_settings`, migration 0011 (applied to the local database only)
- [x] `src/features/settings/`: the range and the default, the read, a writer
      of its own — it is no Learning Transition, nothing in 數學 reads it
- [x] `src/features/sheet/picker-model.ts` (+ test, written first): the
      picker's sections in display order, and what 一鍵選字 ticks
- [x] `src/features/sheet/actions.ts`: `updateSheetPickCount`, the signed-in
      user's own
- [x] `src/features/settings/components.tsx`: the row 一鍵選字數量, saved by
      儲存設定 with the rest
- [x] `src/features/sheet/picker.tsx`: 「一鍵選 15 個」, a link to 設定;
      `src/features/list/queries.ts`: the 未會 words in the List's order

Notes, 2026-12-06: walked in a browser for a fresh account of 48 words. The
count moved 15 → 14 on 設定, saved by 儲存設定 and still 14 after a reload
(`user_settings.sheet_pick_count` read back); the picker's button then read
「一鍵選 14 個」, and on 默寫 it ticked the first 14 words of the List (朋友 …
閱讀) and 生成練習紙 made a 14-word Sheet. On 抄寫 the same button ticks the
same words.

Decisions the issue did not list, the coach's: 一鍵選字 takes the 未會 words in
the 字庫's order (我的年級 first, then school order, oldest first — the two
picker queries gained that ORDER BY) and it replaces whatever 未會 words were
ticked, the due words of a 默寫 Sheet staying ticked before them. It is
offered on a 抄寫 Sheet too. With fewer 未會 words than the count the button
says so (「一鍵選全部（12 個）」). The bar's 「目標約 20」 is gone: the count is
the user's now.
