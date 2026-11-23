# 01: 数据层——books/book_items 与导入动作
**What to build:** `features/book/schema.ts`（books/book_items，spec B1）+ 聚合 `src/db/schema.ts` + drizzle 迁移（`set -a; source .env.local; set +a; npx drizzle-kit generate`，见 AGENTS.md Gotchas）；`actions.ts`：addToBook（幂等去重）、removeFromBook（FR-15 只删引用行）、importManual（组合 bank.createQuestion + book_items，spec B3）、createBook/getOrCreateDefaultBook；`queries.ts`：getBookQuestions（join practice getMastery/getRecentLights 组装列表项：题目标题/标签/红绿灯/徽章）、isInBook(userId, questionIds)、listBooks；`index.ts` 导出 + revalidateKeys。全部查询带 userId 谓词（AD-11）。
**Blocked by:** —
**Bound by:** AD-3, AD-9, AD-11；spec B1/B2/B3/B4/B5
**Status:** ready-for-agent
- [ ] 迁移生成、npm run spec 绿
- [ ] addToBook 重复添加幂等（unique 冲突吞掉）
- [ ] removeFromBook 后 question 与 attempts 仍在（代码可见只删 book_items）
- [ ] importManual 走 bank.createQuestion 唯一写入口（无第二 insert questions 路径）
- [ ] 红绿灯/掌握数据全部来自 practice 导出，book 无自行推导
