# 01: 快照表 + LLM 重排编排 + 规则回退
**What to build:** `features/goals/schema.ts` 增 recommendations + reco_events（spec B1/B6）+ 迁移（`set -a; source .env.local; set +a; npx drizzle-kit generate`）；`features/goals/reco.ts` 扩展：recomputeRecommendations(userId)（B2/B3 编排：ruleCandidates + practice.getMastery 注入排序 + lib/ai structured output 重排 + 未知 id 丢弃 + 失败回退 rule）；ruleCandidates 排序替换为 mastery 维度（未掌握 > 未收录 > 已收录未消灭——经 practice 导出，保留考点命中数作为同级次序）；index.ts 导出 recomputeRecommendations/recomputeKeys。vitest：mock provider 三路径（成功 ai / 失败 rule / 未知 id 丢弃）。
**Blocked by:** —
**Bound by:** AD-5, AD-11, AD-12；spec B1/B2/B3/B7/B8
**Status:** ready-for-agent
- [x] LLM 失败绝不抛出到 UI（回退 rule 快照）
- [x] 快照 questionId 全部 ⊆ 候选集（测试覆盖）
- [x] mastery 排序维度来自 practice 导出（无反向 import、无直连 practice 表）
- [x] 迁移生成、vitest 全过、npm run spec 绿

## Comments

- **文件拆分**：`reco.ts` 为纯核 + LLM 编排（零 db 依赖，单测直引、无 env 需求，
  同 practice/mastery.ts 纪律）；db 壳（ruleCandidates / recomputeRecommendations /
  appendRecoEvents / recomputeKeys）在 `reco-service.ts`。对外导出面照旧经
  index.ts barrel（票面的 reco.ts 扩展在语义上不变，消费方只认 barrel）。
- **候选集剔除已消灭**：AD-12 三层序只列「未清除」状态，mastered 题整题不入
  候选集（消灭＝毕业，不再推荐）。
- **缺漏补规则序的行标 basis='rule'**（逐行如实归因：未经 AI 排序）；LLM 整体
  失败才是全 rule 快照。B3 的「写快照 basis='ai'」按 AI 参与排序的行理解。
- **理由 ≤40 字**（B4）：prompt 指令 + 写入前硬截断；zod 上限 120 只作 sanity，
  避免长一点就整体回退。
- **表**：recommendations PK (user_id, question_id)（B1 原文）；两表对 questions
  RESTRICT（attempts/book_items 口径，AD-9 禁 CASCADE）、userId 不设跨 feature
  FK（exam_goals 先例）；reco_events append-only 无唯一约束——每次渲染一条
  impression 是诚实计数，索引对齐 (user_id, question_id, event) 聚合查询。
- **新增 goals→book 单向边**（isInBook 经 barrel）补「未收录」维度：book 不
  import goals，DAG 无环（AD-11）；goals→practice 经 getMastery，验收通过。
- **recomputeKeys = { home }**：触发点 import 常量而非手写路径（AD-11）。
- **迁移** `0003_jittery_cyclops.sql` 由聚合 schema 生成（env 注入后
  drizzle-kit generate；未跑 migrate——按规则生产库由 merger 串行处理）。
