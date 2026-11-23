# 01: 数据层——print_sessions 与批改动作
**What to build:** `features/print/schema.ts`（spec B1 两表）+ 聚合 + 迁移（env 注入，见 Gotchas）；`actions.ts`：createSession(questionIds)（title 自动「紙本練習 · M月D日 · N 題」）、markResult（先调 practice record-attempt 导出（同一 Server Action 引用，非复制逻辑）再写 item result + 全批改置 done——AD-8 唯一 mutation 纪律）、finishSession（手动提前完成）；`queries.ts`：listSessions（含 graded/total 聚合）、getSessionDetail（题目全量 + 已批结果）；`index.ts` 导出 + revalidateKeys。全部 userId 谓词。
**Blocked by:** —
**Bound by:** AD-3, AD-8（唯一 mutation）, AD-11；spec B1/B4
**Status:** ready-for-agent
- [x] markResult 内部调用 practice 的 recordAttempt 导出（非自建第二判分路径）
- [x] 迁移生成、npm run spec 绿

## Comments

- markResult 时序：先调 `practice.recordAttempt`（其内部单事务写 attempts +
  question_mastery），成功后再写 print_session_items 登记列（第二步写）。若两步
  之间失败，attempt 已落而登记列未写——家长重按一次即可，按 AD-8 纠错=新增一条。
- goals 推荐快照重算（屏幕流由 /practice 路由层 after() 组合）**未**接入
  markResult：接入会给 print 增加一条 print→goals feature 边，超出本票范围；
  推荐会在下一次屏幕自报等触发点刷新。如需对齐屏幕流，建议由 merger 在路由层
  组合（同 recordAttemptAction 模式）。
- schema 补了 unique(session_id, ordinal) 与 unique(session_id, question_id)
  （spec B1 未禁止，防脏数据）；session_id FK 按 B1 用 RESTRICT（v1 会话不删）。
- 标题/session_date 统一按亚洲/台北日历（zh-TW UI，AD-10）；session_date 为
  date 字符串 YYYY-MM-DD。
- 迁移 `0001_spotty_blue_blade.sql` 在合并基态上串行生成（Gotchas 口径）；
  **未**对共享库执行（NEVER drizzle-kit migrate），由 merger/部署应用。
- spec 绿（gate-sync/lint/typecheck/42 tests），commit `t01:`。
