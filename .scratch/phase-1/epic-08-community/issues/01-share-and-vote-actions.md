# 01: share 通路 + 投票动作 + myVote 查询
**What to build:** bank/actions/create-question.ts：CreateQuestionInput 增 `share?: 'private'|'public'`（zod 枚举校验，默认 private，落 visibility）；bank/actions/set-vote.ts：setVote(questionId, value)（official 拒绝抛错、upsert 一人一票、0=取消）；bank/queries.ts：listBankQuestions 增返 myVote（当前用户行，additive 不破坏现有调用方）；index.ts 导出 setVote；vitest：投票边界（spec B7）。
**Blocked by:** —
**Bound by:** AD-9（origin/uploader/status 仍服务端裁定）, AD-11；spec B1/B5
**Status:** done 2026-11-23 — 94dd582
- [x] origin/uploader/status 仍不可由客户端传入（类型层证明）
- [x] official 题投票服务端拒绝
- [x] vitest 全过、npm run spec 绿

## Comments
- `share ?? visibility ?? "private"`：Lane A 已合併的管理端 create-question-dialog 以 `visibility: "public"` 調用唯一寫入口——按「調用點適配、先合併方導出面不破壞」慣例，schema 保留 `visibility` 輸入欄位，`share` 為 B1 規範面（兩者同傳 share 優先）；管理端遷移 `share` 留收尾清理票。
- 「official 拒絕拋錯」落為 `{ ok: false, error }` 判別聯合（repo 錯誤形態約定：不向客戶端拋原始異常）。
- 0=取消落為**刪行**（votes 表 check 約束 value ∈ {1,-1}，不存 0 值行）；無票時取消被同值冪等分支吞掉，不觸 delete——冪等路徑零寫入。
- 規則編排抽 `vote.ts`（applyVote + VoteDeps 注入，**不 import db**）——單測零 env/db 依賴（db client import 期即調 env()，epic-06 已踩過）；db 接線 createDbVoteDeps 在 actions/set-vote.ts。applyVote 不導出到 barrel（避免 "use server" 檔的非 Action 導出面）。
- myVote 為 additive：BankQuestionListItem 增必填 `myVote`（消費方只讀：/bank 頁 + goals/reco-service，無構造點）；查詢帶 userId 謂詞，queries.ts 頭註的 votes 例外口徑同步放寬為「公開計數聚合 + 會話本人行」。
- 票面未列的邊界（最小合理語義）：私人題與已下架題一律拒絕投票——投票是題庫瀏覽的社群信號，非 public+active 即不可投（官方拒絕是其特例）。
- setVote 回傳終態 myVote 供 UI 即時態；vitest 9 例全過（official/私人/下架/非法輸入拒絕、首投、改票、取消、兩種冪等）。
