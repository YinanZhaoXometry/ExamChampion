# 02: toggle 接线 + 题库投票 UI
**What to build:** 手动录入弹窗公開/私人 toggle 激活（默认私人，透传 share）；Agent 确认卡 mini-toggle 激活（确认动作透传）；bank 浏览页投票 UI（👍/👎 + 计数 + myVote 高亮 + official「官方維護」）；公开题即时出现在题库（现查询已支持，回归验证即可）。
**Blocked by:** 01
**Bound by:** AD-1, AD-11; spec B2/B3/B4/B6
**Status:** done 2026-11-23 — 21108b8
- [x] 两处 toggle 默认私人、透传生效（公开题在 bank 可见且署名）
- [x] 投票 UI 与 setVote 接线（official 无投票）
- [x] npm run spec 绿

## Comments
- 公開鏈路回歸（B4）：toggle → importManual/confirmExtraction → createQuestion(share) → visibility='public'+status='active'，listBankQuestions 口徑零改動即時可見；署名沿用 OriginBadge + 路由層 getUserDisplayNames（createQuestion 恆 revalidateKeys.bank）。
- confirm-extraction 的 `share` 放輸入頂層（與 imageKeys 平行）而非 candidate 內——它是收錄選擇，不是提取產物。
- vote-buttons.tsx（bank client 組件）直接 import actions/set-vote、類型 import vote.ts，不經 barrel（會帶入 db，epic-06 慣例）；official 題顯示「官方維護」+ 計數、無投票按鈕（服務端 applyVote 亦拒絕，雙保險）。
- 計數為本地差量樂觀更新（setVote 回傳後按 prev→next 推導），Action 內 revalidatePath("/bank") 收斂服務端真值；他人並發投票在下一輪 RSC 對齊，v1 接受。
- 兩處 toggle 提交/確認後復位私人；彈窗/卡片文案繁體（AD-10）。
- bank page 零改動（myVote 隨 list 返回）；book 頁面與 Lane G 的批量/浮條 UI 零接觸（僅 manual-entry-dialog + book/actions.ts importManual）。
- 登入態手測（Google OAuth）留 owner：headless 無會話走不通 toggle→投票 E2E；next build 全路由 + spec 51 tests 綠已驗。
