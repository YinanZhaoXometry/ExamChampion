# Epic 05 spec — ai-recommendation

已读：spine AD-12（全文不变量）、PRD FR-9、goals/reco.ts 现状、AGENTS.md。

| # | 决策 | 理由 |
|---|---|---|
| B1 | `recommendations(user_id, question_id, rank int, reason text, basis 'ai'\|'rule', generated_at)`，PK (user_id, question_id)——**goals feature 所有**；首页只读快照 | AD-12：LLM 不在渲染路径 |
| B2 | 触发点（无环方案）：① practice 页 recordAttempt 成功后（路由层组合第二动作，同 settings 阈值接線模式）；② goals 保存动作后（goals 页路由层）；③ 首页渲染发现快照缺/过期（generated_at 为空）→ `after()` 内重算。**不做** practice→goals 或 goals→practice 反向 import（AD-11 无环；mastery 维度经 practice 导出函数在 goals 侧调用） | settings 接線先例 |
| B3 | `recomputeRecommendations(userId)`（goals 导出）：ruleCandidates 候选集（现成）+ practice.getMastery 注入掌握维度（未掌握 > 未收录 > 已收录未消灭排序——**替换现在的命中考点数占位序**，见 Lane B ticket 03 备注）→ 调 lib/ai text model structured output：`{ranked:[{questionId, reason}]}` → 校验 questionId ⊆ 候选集（未知丢弃）、缺漏补规则序 → 写快照 basis='ai'；**LLM 异常/自检失败 → 整体回退**：快照按规则序 basis='rule'（推荐区永不空） | AD-12 Rule 全文 |
| B4 | 重排 prompt 注入：候选题题干+标签+掌握状态 + 用户年级/目标考点 + 简明指令（个性化理由 ≤40 字，繁體中文，说明「为什么推荐给你」） | AD-12 推荐理由价值 |
| B5 | 首页推荐区改造：读快照渲染（rank 序），卡片标注 basis='ai' → 「AI 推薦」+ reason 行；basis='rule' → 「規則推薦」；点击「加入學習本」成功时记 click；渲染时 after() 批量记 impression | M3/C2 基线（AD-12） |
| B6 | `reco_events(user_id, question_id, event 'impression'\|'click', created_at)`——goals 所有；v1 只落库无面板（Deferred 已记） | AD-12 |
| B7 | LLM 调用全走 lib/ai（AD-5 唯一接缝），模型 env 注入；失败 console `[ai]` 前缀日志 + 回退；**不阻塞首页渲染**（after() / 后台动作） | AD-5/12 |
| B8 | vitest：mock provider 测 recompute 编排（AI 成功→ai 快照 / AI 失败→rule 快照 / 未知 questionId 丢弃） | AD-8 同款测试纪律 |

Slice: 01（schema+recompute 编排+回退+vitest）→ 02（首页快照渲染+埋点+触发点接线）。
