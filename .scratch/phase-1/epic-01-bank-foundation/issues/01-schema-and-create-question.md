# 01: 数据层——questions/tags/votes 与唯一写入口
**What to build:** bank feature 的全部表与数据访问：`features/bank/schema.ts`（questions/question_tags/tags/votes，AD-9 列定义见 spec B2/B3）、聚合导入 `src/db/schema.ts`、drizzle 迁移文件、`actions/create-question.ts`（`createQuestion` 唯一写入口，spec B4）、`queries.ts`（listBankQuestions/getQuestionsByIds/listTags/addTag，全部带 userId 过滤或显式公开读）、`index.ts` 导出 + `revalidateKeys` 常量。
**Blocked by:** —
**Bound by:** AD-3, AD-9, AD-11；spec B1..B6
**Status:** ready-for-agent
- [ ] `npx drizzle-kit generate` 产出迁移且 `npm run typecheck` 绿
- [ ] createQuestion 的 origin/uploader/status 仅服务端裁定（代码评审可见：客户端参数类型中无此三字段）
- [ ] queries 无一例无 userId 谓词的表级读（votes 聚合读除外，需注释说明只读公开列）
- [ ] index.ts 导出 createQuestion/listBankQuestions/getQuestionsByIds/listTags/addTag/revalidateKeys
