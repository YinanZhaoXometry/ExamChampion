# 01: 快照表 + LLM 重排编排 + 规则回退
**What to build:** `features/goals/schema.ts` 增 recommendations + reco_events（spec B1/B6）+ 迁移（`set -a; source .env.local; set +a; npx drizzle-kit generate`）；`features/goals/reco.ts` 扩展：recomputeRecommendations(userId)（B2/B3 编排：ruleCandidates + practice.getMastery 注入排序 + lib/ai structured output 重排 + 未知 id 丢弃 + 失败回退 rule）；ruleCandidates 排序替换为 mastery 维度（未掌握 > 未收录 > 已收录未消灭——经 practice 导出，保留考点命中数作为同级次序）；index.ts 导出 recomputeRecommendations/recomputeKeys。vitest：mock provider 三路径（成功 ai / 失败 rule / 未知 id 丢弃）。
**Blocked by:** —
**Bound by:** AD-5, AD-11, AD-12；spec B1/B2/B3/B7/B8
**Status:** ready-for-agent
- [ ] LLM 失败绝不抛出到 UI（回退 rule 快照）
- [ ] 快照 questionId 全部 ⊆ 候选集（测试覆盖）
- [ ] mastery 排序维度来自 practice 导出（无反向 import、无直连 practice 表）
- [ ] 迁移生成、vitest 全过、npm run spec 绿
