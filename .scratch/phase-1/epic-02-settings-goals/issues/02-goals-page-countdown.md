# 02: 目标——exam_goals CRUD 与倒计时首页
**What to build:** `features/goals/schema.ts`（exam_goals，spec B2）、迁移、actions（createGoal/updateGoal/deleteGoal/setRecent）、queries（listGoals/createGoal 校验 goal_topics ⊆ bank.listTags——经 bank index.ts 导出调用）、`/(user)/home/page.tsx`：最近目标倒计时 hero（大数字天数+次近目标 chip）+ 目标管理（新增/编辑弹窗：名称/日期/考点标签多选）。根路径 `/` 登录后改 redirect `/home`（spec B8）。
**Blocked by:** 01（本 epic 的），同时依赖 epic-01-bank-foundation 的 bank.listTags 导出已合并
**Bound by:** AD-1, AD-11；spec B2/B4/B7/B8
**Status:** done 2026-11-23 — 0da01d0
- [x] goal_topics 提交时经 bank.listTags 校验，未知标签拒绝并提示
- [x] 倒计时按目标日本地日期计算（客户端），无时区偏移
- [x] 多目标时首页只突出最近一个，其余可查看（FR-7）
- [x] npm run spec 绿

## Comments

- 2026-11-23（Lane B）：按 B5/合并策略创建了**最小 bank stub**（`src/features/bank/index.ts` + `schema.ts`，文件头标注 `// STUB: epic-01 owns the real implementation; merge will take Lane A's version`）。stub 只含契约面：`listTags(userId)`、`listBankQuestions(userId)`、`BankQuestionSummary` 类型，零表定义。合并冲突时以 Lane A 为准。
- 倒计时 hook 用 `useSyncExternalStore`（服务端快照 null、水合后取客户端本地天数）实现 B4 的「客户端计算」——新 react-hooks 规则禁止 effect 内直接 setState，此为官方替身。
- isRecent（B2 的 is_recent）语义 = 用户 pin 的「最近目标」，partial unique index 兜底每用户至多一条；首条目标自动 pin；删除 pin 目标时按 getRecentGoal 同款规则（未来最近 → 过期最晚）转移；getRecentGoal 在无 pin 时按同一规则推导，hero 永有最近目标可显。
- createGoal/updateGoal 拒绝早于今天的日期（倒计时语义）；日期列 `date mode:"string"`（B4 日期语义）。
- `/home` 已加入 proxy 会话存在性前缀（与 /settings 同批）。
