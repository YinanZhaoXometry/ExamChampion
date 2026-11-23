# 03: AI 变式生成——三策略 structured output + 自检
**What to build:** `features/practice/generation.ts`：`generateVariant(question, strategy)` 调 `@/lib/ai`（AI SDK 7，模型 env 注入）：第一步 structured output 生成（zod schema：body_md/answer_md/analysis_md，prompt 注入母题全文+策略定义 PRD FR-22）；第二步自检调用（复核有解性与数值一致性，输出 {ok, reason}）——`ok:false` 则 throw `[ai] 變式自檢未通過: <reason>`，**不写库**；`actions/create-variant.ts`（自检通过才 insert question_variants，记录 created_by_model）；`actions/generate-for-question.ts`（母题变式池轮换复用，池空才新生成，spec B10）；单测：mock provider 验证 schema 解析与自检失败路径。真机冒烟等 AI_API_KEY（注释标注）。
**Blocked by:** 01
**Bound by:** AD-5, AD-9（变式行关联母题）; spec B3/B8/B10
**Status:** done 2026-11-23 — cbedea9
- [x] 自检失败绝不落库（测试覆盖该路径）
- [x] 变式轮换：已有变式时不再调用 LLM
- [x] mock 单测过；npm run spec 绿

## Comments
- 2026-11-23（implementer）: **增量改動 Lane A 的 bank 導出面**（additive，不改既有函數）：新增 `bank.getQuestionForUser(userId, questionId)`（public+active 或上傳者本人+active）。原因：既有導出全是公開讀，而「練自己錄入的 private 題」是主路徑；生成與練習頁都靠它取母題（practice 不直連 questions 表，AD-3/11 保持）。merger 保留該 additive 導出即可，無調用點改寫。
- 2026-11-23（implementer）: AI SDK 7 中 `generateObject` 已標記 deprecated（提示改用 output setting）——按新 API 寫：`generateText({ output: Output.object({ schema }) })`，解析結果在 `result.output`。自檢第二步輸出 {ok, reason}，ok=false throw `[ai] 變式自檢未通過：<reason>`；生成步任何異常同樣包 `[ai]` 前綴。
- 2026-11-23（implementer）: `"use server"` 模塊只能導出異步函數——共享 zod schema（variantRequestSchema 等）放 generation.ts（普通服務端模塊），action 只導出函數。
- 2026-11-23（implementer）: 「輪換」實現為同策略池內隨機取一；B10 硬約束「已有變式時不再調 LLM」由 pool 非空即 return 的分支結構保證（無 last_used 列，v1 不加）。單測 6 例：prompt 構建 ×2、schema 解析/自檢通過（兩次調用、自檢輸入含草稿）/自檢失敗 `[ai]`（後續不可達）/缺字段 zod 失敗/非 JSON 失敗。真機冒煙待 AI_API_KEY（.env.local 為佔位值，未冒煙）。
