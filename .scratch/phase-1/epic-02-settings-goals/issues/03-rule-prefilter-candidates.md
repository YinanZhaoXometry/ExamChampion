# 03: 推荐前半——规则预筛候选与首页推荐区
**What to build:** `features/goals/reco.ts` 导出 `ruleCandidates(userId)`：按 grade + 最近目标 goal_topics 调 bank.listBankQuestions 过滤候选，排序 未收录 > 其余（掌握维度 practice 未建，epic 05 接 AD-8），每项带 `basis`（命中原因）；`/(user)/home` 推荐区渲染候选卡（年级/知识点 chip + basis 一行）+「加入学习本」按钮 disabled 占位（book epic 启用）。未设年级显示引导（spec B6）。**不调用 LLM**——LLM 重排归 epic 05（AD-12）。
**Blocked by:** 01、02，epic-01-bank-foundation 合并后（listBankQuestions 契约）
**Bound by:** AD-12（前半）, AD-11；spec B5/B6/B7
**Status:** done 2026-11-23 — 6020a2f
- [x] ruleCandidates 不 import bank 内部（只走 index.ts 导出）
- [x] 未设年级 → 引导文案，不出空推荐
- [x] 推荐区标记「规则推荐」（epic 05 将区分 AI 排序）
- [x] npm run spec 绿

## Comments

- 2026-11-23（Lane B）：排序按「未收录 > 其余」实现时发现 book/practice 均未落地，「未收录」对全部题目恒真、该排序退化为原序；在其上采用**确定性**规则序「命中考点数降序（稳定，同数保 bank 原序）」——纯规则、无 LLM，epic 05 接 mastery 后替换为 未掌握 > 未收录 > 已收录未消灭（AD-12）。
- 无目标/目标未勾考点时仅按年级预筛（FR-9「考点标签若有」）；basis 组合「年级相符」+「命中考点：…」。
- `ruleCandidates` 返回判别联合 `no-grade | ok(candidates)`（B6：未设年级是引导态而非空态）；首页容量 `RECO_LIMIT = 6`（候选集物化快照归 epic 05，本票直读规则候选）。
- 「加入學習本」disabled 占位按钮带 title/aria 说明（book epic 启用）；推荐区带「規則推薦」chip + 说明行（epic 05 区分 AI 排序）。
- goals → settings 经 `@/features/settings` barrel 单向依赖（AD-11 DAG），goals → bank 仅 `@/features/bank` 导出面。
