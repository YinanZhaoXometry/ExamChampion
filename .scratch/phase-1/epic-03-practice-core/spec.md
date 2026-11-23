# Epic 03 spec — practice-core

Grill output。已读：spine（AD-5/7/8）、PRD §4.4/§4.6/§4.7、AGENTS.md、原型交互基线。

| # | 决策 | 理由 |
|---|---|---|
| B1 | `attempts`：`(id, user_id, question_id→questions RESTRICT, variant_id nullable 备注, result 'G'\|'R', source 'screen'\|'paper', created_at)`；index (user_id, question_id, created_at)。**insert-only**：不写任何 update/delete action | AD-8 append-only；variant_id 指向来源变式，轨迹主键是母题 |
| B2 | `question_mastery`：PK (user_id, question_id)、`streak int, mastered bool, mastered_at timestamptz, updated_at`——物化于 (用户,母题)，**不挂 book** | AD-8（对抗评审 F1）；多本/移出/纸本批改语义连续 |
| B3 | `question_variants`：`(id, question_id→questions RESTRICT, strategy 'numeric'\|'samer'\|'advanced', body_md, answer_md, analysis_md, created_by_model text, created_at)`；**表归 practice 所有**（对抗评审 F4）；UI 层映射中文标签 數值替換/同類變式/進階拔高（DB 英文枚举，AD-10 只管 UI 字符串） | spine 评审定案；DB 不存中文枚举 |
| B4 | 状态机纯函数核 `mastery.ts`：`computeNextMastery(prev, result, threshold)`、`recompute(userId)` 全量重建（attempts 不可变→永远可重建）。`recordAttempt` Server Action 单事务：insert attempt + upsert mastery；threshold 从 `@/features/settings` 读（**stub 规则**见票 04） | AD-8；纯函数可 vitest（spec B7） |
| B5 | `getRecentLights(userId, questionIds, window)` 由 practice 导出——book/bank/print 只消费，不自行推导（对抗评审 F7 唯一推导者） | AD-8/11 |
| B6 | QuestionMarkdown：`src/components/question-markdown.tsx`，react-markdown + remark-gfm + remark-math + rehype-katex + 全局 `katex.min.css`；Mermaid = 自定义 code 组件 dynamic import mermaid（**不用 rehype-mermaid**，其默认依赖 Playwright）；**不加 rehype-raw**（react-markdown 默认转义裸 HTML，安全默认） | AD-7；web-verify 评审结论 |
| B7 | vitest：devDependency + `vitest run`；本 epic 只测纯核（computeNext/recompute 边界：连 3 消灭、错误重置、阈值变化）。**test gate 注册进 spec 链由 merger 在 epic 收尾做** | AGENTS.md gate 锁步，避免与 Lane B 行冲突 |
| B8 | `generateVariant(question, strategy)`：lib/ai structured output（zod schema：body/answer/analysis）→ 第二步自检（复核有解性+数值一致）→ 失败 throw `[ai]` 前缀错误**不入库**。单测用 mock provider 测 schema 解析与提示构建；真机冒烟等 AI_API_KEY | AD-5；Golden set 归 Deferred（memlog question） |
| B9 | 练习页 `/(user)/practice/[questionId]`：变式题卡（策略 pill）→ 对答案（展开答案解析）→ 自报 對/錯 → toast + 红绿灯更新；母题无变式时先调 generate。样式基调同 spec（原型交互基线） | FR-21/26/27/28、原型 |
| B10 | 「再來一道變式」优先复用已生成变式（轮换），变式池空时才新生成——省 AI 调用 | 免费档限速护栏 |

Slice: 01（schema+状态机+vitest）∥ 02（QuestionMarkdown）→ 03（AI 生成，blocked 01）→ 04（UI 接线，blocked 01/02/03）。
