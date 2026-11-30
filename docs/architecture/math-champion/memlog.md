---
scope: Math Champion 全系统架构 spine
purpose: solo 开发者的编码底座（唯一交付物）
altitude: initiative → features
updated: 2026-11-29T18:03
---


- (direction) 需求源=PRD final(ticket Requirements 缺席,待 Sofia 后补);交互基线=throwaway/prototype-ui-walkthrough;deliverable=编码底座唯一文档
- (decision) AD Paradigm=模块化单体:Next.js 16 App Router server-first(RSC+Server Actions),feature slice src/features/* 自持数据访问;无独立 REST 层(仅 AI 流式与 R2 presign 走 Route Handlers)
- (decision) AD Stack/Deploy=Next.js+TS strict+Tailwind v4 部署 Vercel(用户选定),preview/production 两环境,无 staging,密钥全走 Vercel env
- (decision) AD Data=Neon Postgres+Drizzle ORM;schema 按 feature 聚合于 src/db;drizzle-kit 迁移;跨 feature 只经 feature 导出层
- (decision) AD Auth=Better Auth(1.7+)+仅 Google provider;角色=user+admin flag(网站管理员);admin 路由 middleware 门禁;弃用 NextAuth/Auth.js v5(beta 停滞+项目并入 Better Auth)
- (decision) AD AI seam=src/lib/ai 单适配器:AI SDK 7 OpenAI-compatible→BigModel(bigmodel.cn);模型名走 env;全部 AI 调用仅服务端;生成=结构化输出+自检两步,失败显式报错不静默入库
- (decision) AD Storage=R2 单桶 S3 API:presigned PUT 直传(键 u/<userId>/<uuid>),读走 R2 公开 r2.dev;唯一入口 src/lib/storage
- (decision) AD RichText=Markdown(CommonMark+GFM+math)为题目唯一源格式;统一渲染组件供 app/print/preview 三面共用;Mermaid/KaTeX 客户端 dynamic import
- (decision) AD Mastery=attempts append-only 不得改删;连续计数/mastered 在写入事务内派生;屏幕自报与纸本批改两条路径必须走同一 Server Action mutation(practice feature 独占)
- (decision) AD Entities=questions 表单一注册表(题库+学习本引用+AI 变式另表关联母题);book_items 引用行不复制;visibility 控公开/私人;votes unique(user,question)
- (decision) AD i18n=UI 繁體中文硬编码,无 i18n 框架(v1);内容语言不限
- (assumption) R2 公开读(r2.dev)可接受:题目图片为非敏感数学图形;若未来收录敏感内容需收紧为流式代理
- (constraint) AGENTS.md 门禁锁步:首个代码 commit 必须 same-commit 更新 AGENTS.md(stack/commands/state-truth/seams)+Makefile GATES+ci.yml(gate-sync)
- (version) Next.js 16.4.6 Active LTS;AI SDK 7;Better Auth 1.7+;GLM 免费档 GLM-4.6V-Flash(视觉)/GLM-4.7-Flash(文本),GLM-5.x/OCR 可经 env 升级 — 均 web-verified 2026-11-23
- (event) Deferred:测试(仅 mastery 状态机+AI 适配器单测)/服务端 PDF(revisit=打印体验不足)/可观测性(Vercel logs)/子账号/i18n 框架/虚拟化列表
- (event) 评审门:lint 0 findings;web-verify PASS with 2 must-fix(Next16 middleware→proxy.ts;R2 读绑自定义域名非 r2.dev)+admin 门禁双层化+mermaid 自定义渲染器 — 已修
- (decision) 对抗评审 4 CRITICAL 已修:AD-8 掌握态物化于 question_mastery(user,question)+attempts 指向母题+阈值变更全量重算;AD-9 题目行唯一写入口 bank.createQuestion(origin/uploader 服务端裁定)+软删+RESTRICT;变式表归 practice;AD-11 feature 单向依赖+路由层组合+userId 谓词查询
- (event) spine finalized (status:final, 2026-11-23);AD-1..11,下一步=脚手架编码
- (decision) 用户裁决:智能推荐要 AI → 新增 AD-12 混合式:规则预筛候选+LLM 重排与理由(structured output,仅候选集内,不凭空荐题)+recommendations 快照表(goals 所有)+after() 重算+规则回退+impression/click 埋点;v1 不引 pgvector
- (question) 聊天护栏两条待裁决:①讲解默认苏格拉底式追问,完整解法二次展开;②自检步用更强模型(免费生成+付费复核)+20题 golden set 回归 — 建议采纳,未拍板
- (change) 约束修订(用户裁决):门禁编排从 Makefile 迁移到 npm scripts——package.json scripts.spec=gate-sync&&lint&&typecheck 为唯一 gate 源;check-gate-sync.sh 重指向 spec 链;Makefile 删除;CI 补 setup-node+npm ci(修复潜伏 bug:从未装依赖) — commit 9156aa8
- (decision) AD-4 修订(用户裁决):Better Auth 增 emailAndPassword 通道(emailAndPassword.enabled,minPasswordLength=8,邮箱验证关闭);AD-4 原文已原地更新,ID 不变;seed:demo(tsx+env-file)幂等种子:admin 演示号+标签+4 公开题+book+goal+attempts/mastery(经 computeNextMastery 折叠保证一致)
- (change) 约束修订(用户裁决):包管理器从 npm 迁到 pnpm——package.json 钉 packageManager=pnpm@10.34.9(钉 10.x 而非 12.x:Vercel 按 lockfileVersion 选 pnpm 版本,不读 packageManager,见 AGENTS.md Gotchas);pnpm-lock.yaml 取代 package-lock.json(864 包版本零变化,lockfile 无 registry 地址);spec 链/gate-sync/CI 同步改 pnpm;修幽灵依赖 @ai-sdk/provider(测试直接 import 的传递依赖,升为 devDependency);esbuild postinstall 经 pnpm.onlyBuiltDependencies 放行 — 2026-11-29
- (change) typecheck 门补 next typegen:LayoutProps 等路由全局类型由 Next 生成在 .next/(gitignored),冷检出 CI 裸 tsc 报 TS2304(main 上 CI 失败根因,run 45207311253);脚本改为 next typegen && tsc --noEmit,本地冷启动模拟已验证 — 2026-11-29
