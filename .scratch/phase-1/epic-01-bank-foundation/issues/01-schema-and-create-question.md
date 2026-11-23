# 01: 数据层——questions/tags/votes 与唯一写入口
**What to build:** bank feature 的全部表与数据访问：`features/bank/schema.ts`（questions/question_tags/tags/votes，AD-9 列定义见 spec B2/B3）、聚合导入 `src/db/schema.ts`、drizzle 迁移文件、`actions/create-question.ts`（`createQuestion` 唯一写入口，spec B4）、`queries.ts`（listBankQuestions/getQuestionsByIds/listTags/addTag，全部带 userId 过滤或显式公开读）、`index.ts` 导出 + `revalidateKeys` 常量。
**Blocked by:** —
**Bound by:** AD-3, AD-9, AD-11；spec B1..B6
**Status:** done 2026-11-23 — 12ec643 on epic/p1-01-bank-foundation
- [ ] `npx drizzle-kit generate` 产出迁移且 `npm run typecheck` 绿
- [ ] createQuestion 的 origin/uploader/status 仅服务端裁定（代码评审可见：客户端参数类型中无此三字段）
- [ ] queries 无一例无 userId 谓词的表级读（votes 聚合读除外，需注释说明只读公开列）
- [ ] index.ts 导出 createQuestion/listBankQuestions/getQuestionsByIds/listTags/addTag/revalidateKeys

## Comments

- 2026-11-23 (t01 agent): `addTag` 落在 `actions/add-tag.ts`（file-level `"use server"`）而非票面所述 `queries.ts`——Server Action 必须位于指令标记文件才能被客户端组件导入（AD-1/Next 约束）；`queries.ts` 内混用会使客户端 bundle 拉进 db 依赖。index.ts 照常导出。
- 2026-11-23 (t01 agent): `listBankQuestions` 的 "uploader" 返回为 `uploaderId`；显示名由路由层经 auth feature 导出面组合（AD-11：跨 feature 数据在路由层取数组合，bank 不直读 user 表）。
- 2026-11-23 (t01 agent): `origin` 服务端裁定 = 会话角色（admin→'official'，其余→'community'）；'ai' 留给 agent epic 在 `createQuestion` 内部扩展服务端裁定，不由客户端传入。`visibility` 允许调用方显式传 'public'（FR-35 公开分享），未传时服务端套默认 'private'（FR-34/A9）——票面验收的三字段（origin/uploader/status）不在客户端输入类型中。
- 2026-11-23 (t01 agent): FK 口径——对 questions 的外键一律 RESTRICT（AD-9 字面）；仅 tags.id 被 question_tags 引用侧用 CASCADE（标签摘除不涉轨迹）、votes.user_id 用 CASCADE（用户行衍生数据）。管理员删除走软删，物理删除被 RESTRICT 挡住。
- 2026-11-23 (t01 agent): 新增 `drizzle.config.ts`（此前缺失；generate 无需 DB）。`drizzle-kit migrate` 需真实 DATABASE_URL，留待 owner 配 dbCredentials 后执行；本 epic 只提交迁移文件。
- 2026-11-23 (t01 agent): 手测清单延后——worktree 无真实数据库/Google OAuth，DB 落库验证待 owner 环境；本票以 `npm run spec` 绿 + `next build` 通过（RSC/Action 编译）作验证。
