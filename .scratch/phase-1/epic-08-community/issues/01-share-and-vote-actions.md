# 01: share 通路 + 投票动作 + myVote 查询
**What to build:** bank/actions/create-question.ts：CreateQuestionInput 增 `share?: 'private'|'public'`（zod 枚举校验，默认 private，落 visibility）；bank/actions/set-vote.ts：setVote(questionId, value)（official 拒绝抛错、upsert 一人一票、0=取消）；bank/queries.ts：listBankQuestions 增返 myVote（当前用户行，additive 不破坏现有调用方）；index.ts 导出 setVote；vitest：投票边界（spec B7）。
**Blocked by:** —
**Bound by:** AD-9（origin/uploader/status 仍服务端裁定）, AD-11；spec B1/B5
**Status:** ready-for-agent
- [ ] origin/uploader/status 仍不可由客户端传入（类型层证明）
- [ ] official 题投票服务端拒绝
- [ ] vitest 全过、npm run spec 绿
