# 02: 目标——exam_goals CRUD 与倒计时首页
**What to build:** `features/goals/schema.ts`（exam_goals，spec B2）、迁移、actions（createGoal/updateGoal/deleteGoal/setRecent）、queries（listGoals/createGoal 校验 goal_topics ⊆ bank.listTags——经 bank index.ts 导出调用）、`/(user)/home/page.tsx`：最近目标倒计时 hero（大数字天数+次近目标 chip）+ 目标管理（新增/编辑弹窗：名称/日期/考点标签多选）。根路径 `/` 登录后改 redirect `/home`（spec B8）。
**Blocked by:** 01（本 epic 的），同时依赖 epic-01-bank-foundation 的 bank.listTags 导出已合并
**Bound by:** AD-1, AD-11；spec B2/B4/B7/B8
**Status:** ready-for-agent
- [ ] goal_topics 提交时经 bank.listTags 校验，未知标签拒绝并提示
- [ ] 倒计时按目标日本地日期计算（客户端），无时区偏移
- [ ] 多目标时首页只突出最近一个，其余可查看（FR-7）
- [ ] npm run spec 绿
