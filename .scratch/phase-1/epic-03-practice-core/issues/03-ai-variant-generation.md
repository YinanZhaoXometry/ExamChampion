# 03: AI 变式生成——三策略 structured output + 自检
**What to build:** `features/practice/generation.ts`：`generateVariant(question, strategy)` 调 `@/lib/ai`（AI SDK 7，模型 env 注入）：第一步 structured output 生成（zod schema：body_md/answer_md/analysis_md，prompt 注入母题全文+策略定义 PRD FR-22）；第二步自检调用（复核有解性与数值一致性，输出 {ok, reason}）——`ok:false` 则 throw `[ai] 變式自檢未通過: <reason>`，**不写库**；`actions/create-variant.ts`（自检通过才 insert question_variants，记录 created_by_model）；`actions/generate-for-question.ts`（母题变式池轮换复用，池空才新生成，spec B10）；单测：mock provider 验证 schema 解析与自检失败路径。真机冒烟等 AI_API_KEY（注释标注）。
**Blocked by:** 01
**Bound by:** AD-5, AD-9（变式行关联母题）; spec B3/B8/B10
**Status:** ready-for-agent
- [ ] 自检失败绝不落库（测试覆盖该路径）
- [ ] 变式轮换：已有变式时不再调用 LLM
- [ ] mock 单测过；npm run spec 绿
