# 01: 数据层——attempts/question_mastery/question_variants 与掌握状态机
**What to build:** `features/practice/schema.ts`（三表，spec B1/B2/B3，FK RESTRICT）+ 聚合 `src/db/schema.ts` + drizzle 迁移；`features/practice/mastery.ts` 纯函数核：`computeNextMastery(prev, result, threshold)`（连 threshold 次正确→mastered，任一错误重置）、`recomputeMasteryFromAttempts(userId, attempts, threshold)`；`actions/record-attempt.ts`：单事务 insert attempt + upsert mastery（threshold 经 `@/features/settings` 读，stub 规则见票 04）；`queries.ts`：`getMastery(userId, questionIds)`、`getRecentLights(userId, questionIds, window)`（spec B5）；`index.ts` 导出 + revalidateKeys；vitest（`npm i -D vitest`，`vitest.config.ts`，`mastery.test.ts` 覆盖：连 3 消灭/错误重置/阈值 1 或 10 边界/recompute 与增量一致）。
**Blocked by:** —
**Bound by:** AD-3, AD-8, AD-11；spec B1/B2/B4/B5/B7
**Status:** ready-for-agent
- [ ] 迁移生成、npm run spec 绿、`npx vitest run` 全过
- [ ] 全仓无任何 update/delete attempts 的代码路径（append-only）
- [ ] recordAttempt 单事务（评审可见 drizzle transaction 包裹两写）
- [ ] getRecentLights 是唯一窗口推导出口
