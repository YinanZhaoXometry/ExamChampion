# 03: 推荐前半——规则预筛候选与首页推荐区
**What to build:** `features/goals/reco.ts` 导出 `ruleCandidates(userId)`：按 grade + 最近目标 goal_topics 调 bank.listBankQuestions 过滤候选，排序 未收录 > 其余（掌握维度 practice 未建，epic 05 接 AD-8），每项带 `basis`（命中原因）；`/(user)/home` 推荐区渲染候选卡（年级/知识点 chip + basis 一行）+「加入学习本」按钮 disabled 占位（book epic 启用）。未设年级显示引导（spec B6）。**不调用 LLM**——LLM 重排归 epic 05（AD-12）。
**Blocked by:** 01、02，epic-01-bank-foundation 合并后（listBankQuestions 契约）
**Bound by:** AD-12（前半）, AD-11；spec B5/B6/B7
**Status:** ready-for-agent
- [ ] ruleCandidates 不 import bank 内部（只走 index.ts 导出）
- [ ] 未设年级 → 引导文案，不出空推荐
- [ ] 推荐区标记「规则推荐」（epic 05 将区分 AI 排序）
- [ ] npm run spec 绿
