# Issue 03: 一鍵選字 — the saved count on 設定, the button on the picker

Status: todo

- [ ] `src/features/settings/schema.ts`: `sheet_pick_count` on
      `user_settings`, migration 0011 (applied to the local database only)
- [ ] `src/features/settings/`: the range and the default, the read, a writer
      of its own — it is no Learning Transition, nothing in 數學 reads it
- [ ] `src/features/sheet/picker-model.ts` (+ test, written first): the
      picker's sections in display order, and what 一鍵選字 ticks
- [ ] `src/features/sheet/actions.ts`: `updateSheetPickCount`, the signed-in
      user's own
- [ ] `src/features/settings/components.tsx`: the row 一鍵選字數量, saved by
      儲存設定 with the rest
- [ ] `src/features/sheet/picker.tsx`: 「一鍵選 15 個」, a link to 設定;
      `src/features/list/queries.ts`: the 未會 words in the List's order
