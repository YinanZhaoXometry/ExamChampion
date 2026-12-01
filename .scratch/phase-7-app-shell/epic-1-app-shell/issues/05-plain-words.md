# 05: Plain words on the 數學 screens

**What to build:** the strings the design's Voice and Tone table rules on: the goal's empty state loses its requirement id; 設定's introduction says only what the three settings do; its 判分方式 row says the student reports 對 or 錯 (the app marks nothing itself); the greyed 批量重練 button, a placeholder for a feature not built, is gone; an unavailable question is explained in plain words.

Spec: [spec.md](../spec.md) (Implementation Decisions: strings on the 數學 screens) · UI: [EXPERIENCE.md](../../../../docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/EXPERIENCE.md) (Voice and Tone) · IDs: R9.

**Blocked by:** 04-one-name-and-palette (the same 設定 file).

**Status:** ready-for-agent

- [x] the goal's empty state reads 還沒有考試目標——建立一個，首頁會開始倒計時。 with no id
- [x] 設定's introduction reads 年級、消滅閾值與紅綠燈窗口；改動後首頁推薦會自動更新。 and its 判分方式 row reads 判分方式：自己報 對 / 錯（屏幕作答與紙本批改）
- [x] the 批量重練 button is gone and 列印練習 fills its row
- [x] an unavailable question reads 這道題已下架。移出後可以重新匯入。
- [x] no string on a 數學 screen names a requirement id, a transaction or a replay

- 2026-12-01, done by the agent session in the worktree. A grep over the 數學 screens for a requirement id, a ticket, a spec, a transaction or a replay in interface text found three leaks and a placeholder: the goal's empty state (its id removed), 設定's introduction (now 年級、消滅閾值與紅綠燈窗口；改動後首頁推薦會自動更新。), its 判分方式 row (自己報 對 / 錯（屏幕作答與紙本批改）, as the 數學 PRD's confirmed A3 says) and the greyed 批量重練 button (removed; 列印練習 fills its row). The unavailable question reads 這道題已下架。移出後可以重新匯入。 設定 and 學習本 were read back rendered from a signed-in headless Chrome; the goal's empty state does not render for the demo account, which has a goal, so that one is checked by the source. Code comments still cite the ids they always did: they are not on screen. 161 unit tests, typecheck and lint pass.
