# 01: 数据层——books/book_items 与导入动作
**What to build:** `features/book/schema.ts`（books/book_items，spec B1）+ 聚合 `src/db/schema.ts` + drizzle 迁移（`set -a; source .env.local; set +a; npx drizzle-kit generate`，见 AGENTS.md Gotchas）；`actions.ts`：addToBook（幂等去重）、removeFromBook（FR-15 只删引用行）、importManual（组合 bank.createQuestion + book_items，spec B3）、createBook/getOrCreateDefaultBook；`queries.ts`：getBookQuestions（join practice getMastery/getRecentLights 组装列表项：题目标题/标签/红绿灯/徽章）、isInBook(userId, questionIds)、listBooks；`index.ts` 导出 + revalidateKeys。全部查询带 userId 谓词（AD-11）。
**Blocked by:** —
**Bound by:** AD-3, AD-9, AD-11；spec B1/B2/B3/B4/B5
**Status:** done 2026-11-23 — 4f4a85c
- [x] 迁移生成、npm run spec 绿
- [x] addToBook 重复添加幂等（unique 冲突吞掉）
- [x] removeFromBook 后 question 与 attempts 仍在（代码可见只删 book_items）
- [x] importManual 走 bank.createQuestion 唯一写入口（无第二 insert questions 路径）
- [x] 红绿灯/掌握数据全部来自 practice 导出，book 无自行推导

## Comments

- `isInBook` 口徑＝任一學習本命中即 in（一題多本語義，「已在學習本」徽章不綁單本）；SQL 經 join books 落 userId 謂詞。
- `addToBook` 逐題經 `bank.getQuestionForUser` 過濾可見性（防把他人 private 題 id 塞進本），批量上限 100；成功計數取 `onConflictDoNothing().returning()` 長度。
- `getBookQuestions` 逐題取數（`bank.getQuestionForUser`，N+1）——v1 單本規模數十行可接受；批量「公開或本人」讀留作日後 bank 增量導出（按倉規不改 Lane A 導出面）。
- `getOrCreateDefaultBook` **不調 revalidatePath**（/book 首屏渲染期調用，Next 禁渲染期失效緩存）；併發首訪可能同名兩本——spec B1 無唯一約束，v1 單賬號家庭忽略。
- book→{bank, practice, settings} 單向邊；`/bank` 路徑常量 import bank 導出面（AD-11 消費常量而非手寫字符串）。
- 新 worktree 注意：typecheck 前需 `npx next typegen`（無 .next 生成類型時 layout.tsx 的 `LayoutProps` 報錯），spec 鏈本身不受影響。
