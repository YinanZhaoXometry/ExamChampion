---
name: 'Math Champion 架构 Spine'
type: architecture-spine
purpose: build-substrate
altitude: initiative
paradigm: server-first modular monolith (RSC + Server Actions, feature slices)
scope: Math Champion 全系统（学生端、社群题库、列印、网站管理员端、AI 服务）
status: final
created: 2026-11-23
updated: 2026-11-23
binds: [PRD FR-1..FR-37, NFR-1..NFR-5]
sources:
  - ../../product/prd-math-champion/prd-math-champion.md
  - ../../product/prd-math-champion/addendum.md
  - ../../product/prd-math-champion/memlog.md
  - git:throwaway/prototype-ui-walkthrough（交互基线）
---

# Architecture Spine — Math Champion

## Design Paradigm

**Server-first 模块化单体**（one deployable, one database）：Next.js App Router 的 React Server Components 直接经 feature 自有的数据访问层取数，写操作全部走 Server Actions；不设独立 REST/API 层——仅两类例外必须用 Route Handler（对外契约）：AI 流式响应、R2 presigned URL 签发。目录即边界：

```text
src/features/<domain>/    # 领域切片：schema.ts + queries.ts + actions.ts + components/
src/lib/<seam>/           # 横切接缝：ai / storage / auth（config、env 校验在 src/env.ts）
src/app/                  # 路由壳：页面组装 feature 组件，不放业务逻辑
```

Feature 之间不互相 import 内部实现，只经各自 `index.ts` 导出的公共函数；跨 feature 读数据一律走对方的导出 API，不直接拼表。

## Invariants & Rules

```mermaid
flowchart TD
    A[src/app 路由壳] --> B[src/features/*]
    B --> C[src/db schema + queries]
    B --> D[src/lib/ai]
    B --> E[src/lib/storage]
    B --> F[src/lib/auth]
    D --> G[BigModel GLM]
    E --> H[R2]
    C --> I[Neon PG]
    A --> J[src/proxy.ts: 会话存在性检查]
    A --> K[admin layout/actions: role 复查]
```

*依赖方向仅此一条：`app → features → (db | lib)`；`lib` 与 `db` 不反向依赖 `features`；`features` 之间只经 `index.ts` 导出面。*

### AD-1 — Server-first，写操作只走 Server Actions

- **Binds:** all features（尤其 FR-26/27/32 两条判分路径、FR-19 确认添加、FR-35 公开分享）
- **Prevents:** 同一业务动作出现 fetch-API 与 Server Action 两条实现；客户端直连数据库；逻辑漂移进组件
- **Rule:** 一切 mutation = `feature/actions.ts` 中带 `"use server"` 的函数，入参出参为可序列化类型；Route Handler 仅限 AI 流式与 presign（见 AD-5/6），不得新增第三类业务 API

### AD-2 — Stack 与部署形态 [ADOPTED]

- **Binds:** 全仓
- **Prevents:** 版本漂移、第二个部署目标、环境配置分叉
- **Rule:** Next.js 16（App Router）+ TypeScript strict + Tailwind v4（小版本在脚手架时锁定——v4×Turbopack 仍有已知 bug，升级需验证构建）；仅部署 Vercel（preview + production 两环境，无 staging）；一切服务端密钥走 Vercel 环境变量并在 `src/env.ts` 校验，代码中不得出现 `process.env.X!` 式裸取；`NEXT_PUBLIC_*` 仅限非机密（如 R2 公开域名）

### AD-3 — 数据访问：Neon Postgres + Drizzle，schema 按 feature 聚合

- **Binds:** FR-3/4（题库）、FR-10/13/14（学习本与轨迹）、FR-33..37（社群）、FR-29..32（列印练习）
- **Prevents:** 两个 ORM/原生 SQL 散落；跨 feature 直连他人表；schema 定义与迁移分叉
- **Rule:** 每张表定义在所属 feature 的 `schema.ts`，聚合导入到 `src/db/schema.ts`；迁移只经 `drizzle-kit`；feature A 需要数据 B 时调用 B 的 `queries.ts` 导出函数

### AD-4 — 鉴权：Better Auth + Google/邮箱密码双通道，双角色

- **Binds:** FR-1（Google 默认引导 + 邮箱密码，2026-11-23 修订）、FR-37（管理员专用界面）、FR-35（上传署名）
- **Prevents:** 自造 session、第二套登录路径、admin 界面漏权限
- **Rule:** Better Auth 持会话（`emailAndPassword.enabled` + Google social provider），凭据入自家 PG（Drizzle adapter）；邮箱验证关闭（家庭信任模型 [A8]）；用户表带 `role: 'user' | 'admin'`。门禁两层：`src/proxy.ts`（Next 16 已弃用 middleware 命名）仅做 `getSessionCookie()` 存在性检查（Edge、无 DB）；**真正的 role 校验**在 `/admin` layout 与全部 admin Server Actions 内经 `auth.api.getSession()` 复查——proxy 不是权限边界。v1 不做子账号/多角色

### AD-5 — AI 接缝：唯一适配器，服务端专用，生成必须"结构化输出 + 自检"

- **Binds:** FR-18（批量提取）、FR-19（HITL）、FR-22/23（三策略出题 + 附答案解析）、NFR-3（数学严谨）、FR-23 问题反馈
- **Prevents:** key 暴露到客户端；第二个 AI SDK；供应商锁死；无解题目静默入库；客户端伪造 `origin='ai'`
- **Rule:** 所有模型调用收敛在 `src/lib/ai`（AI SDK 7 OpenAI-compatible provider → BigModel）；模型名仅经 env（`AI_VISION_MODEL` / `AI_TEXT_MODEL`）注入；提取与出题用 structured output 定义 schema，产出须过"自检"第二步（模型复核有解性与数值一致性）才返回；自检失败显式报错并记录，不入库。AI 的 Route Handler 必须先过 session 检查；**提取载荷是瞬态的**（内存/前端暂存），未经用户确认不得写库——确认添加走 AD-9 的唯一创建路径

### AD-6 — 文件存储：R2 单桶，presigned 直传，读走桶自定义域名

- **Binds:** FR-12（粘贴图片/SVG 资产）、FR-30（打印视图引用资产）
- **Prevents:** 图片 base64 灌进数据库；第二套存储客户端；直传绕过服务端配额；URL 因换域名失效需要数据迁移
- **Rule:** 唯一入口 `src/lib/storage`；Route Handler 按 session 签发 presigned PUT（R2 API token，`region:"auto"`），对象键 `u/<userId>/<uuid>.<ext>`；**读取 URL 从第一天起绑定桶的自定义域名**（`R2_PUBLIC_BASE_URL` env）——r2.dev 有速率限制且 Cloudflare 明言不适合生产；URL 直接进 Markdown，故域名一旦确定不再更换；类型/大小白名单在签发处校验

### AD-7 — 富文本规范：Markdown 是唯一源格式，渲染组件全站唯一

- **Binds:** FR-3/12（题干/答案/解析）、FR-31（打印视图）、FR-19（预览卡）
- **Prevents:** 应用视图 / 打印视图 / Agent 预览三面渲染漂移；HTML 注入
- **Rule:** 题目内容一律存 Markdown（CommonMark + GFM + `$…`/`$$…` 数学块），图片以存储域名 URL 内联；展示只经 `<QuestionMarkdown>`（react-markdown + remark-gfm + remark-math + rehype-katex 管线，全局引入 `katex.min.css`），任何界面不得手写第二套渲染；Mermaid 以自定义 `language-mermaid` 代码块渲染器实现（**不用** rehype-mermaid——其默认依赖 Playwright）；Mermaid/KaTeX/打印样式走客户端 `dynamic(() => import(...))` 懒加载

### AD-8 — 掌握状态机：append-only 轨迹、物化于 per-question、单一 mutation

- **Binds:** FR-13/14（红绿灯/连续 3 次判定）、FR-27/32（自报与纸本批改）、FR-15（移出保留轨迹）、FR-29（批改无学习本归属的题）、M1/C1 指标
- **Prevents:** 两条判分路径各算各的掌握度；轨迹被改写；连续计数/红绿灯窗口口径不一；改阈值后旧数据永不刷新；多学习本与移出语义撕裂
- **Rule:** `attempts` 表 append-only（insert-only，永不 update/delete，纠错=新增一条），**主键外键一律指向母题 `question_id`**（`variant_id` 仅作来源备注列）；掌握状态物化于 `question_mastery(user_id, question_id, streak, mastered, mastered_at)`——按 (用户, 题目) 一行，**不挂 book**（同一题在多本/移出后轨迹仍连续）；`streak`/`mastered` 只能在 attempt 写入的**同一事务**内由 `practice` 的唯一状态机函数重算；屏幕自报（FR-27）与纸本批改（FR-32）调用同一 Server Action `recordAttempt`，纸本练习的"已完成"是派生态（全部题已批改），不是第二笔事务；红绿灯窗口的唯一推导函数 `getRecentLights(questionIds, window)` 由 `practice` 导出，book/bank/print 只消费；**阈值变更**（settings）在同一事务内调用 `practice.recomputeMastery(userId)` 以新阈值重算该用户全部 `question_mastery`（attempts 不可变，掌握状态永远可全量重建）

### AD-9 — 题目实体：单一注册表 + 引用式学习本 + 单一写入口

- **Binds:** FR-3（管理员维护）、FR-33..36（导入/公开/署名/投票）、FR-24（变式归属）、FR-15（移出保留轨迹）、FR-11/19（手录与 AI 确认入库）
- **Prevents:** 题目在"题库/学习本/变式"三处各存一份；公开分享复制出行；`origin`/`uploader` 在三条入库路径上标注意义漂移；客户端伪造来源；管理员删除级联吞掉 append-only 轨迹；投票口径分裂
- **Rule:** `questions` 是唯一题目注册表：`visibility: 'private' | 'public'`、`origin: 'official' | 'community' | 'ai'`、`uploader_id`、`status: 'active' | 'removed'`。**全部题目行创建走 `bank.createQuestion` 唯一函数**（手录、AI 确认、管理员新增、公开分享都是它的调用方）；`origin`/`uploader_id`/`status` 由该函数**服务端裁定**，客户端载荷不可传入。学习本 = `book_items(book_id, question_id)`，unique(book_id, question_id)，一题可入多本；导入/移出不复制，轨迹随 question_id 保留。AI 变式 = `question_variants` 行强制关联母题，**表归 `practice` feature 所有**，仅经其生成 Action 写入。`votes` 以 unique(user_id, question_id) 一人一票。管理员删除 = 软删（`status:'removed'`，`deleted_at`）；`attempts` 等对 questions 的外键一律 RESTRICT，禁止 CASCADE（守护 AD-8 的 append-only）。

### AD-10 — 语言与文案

- **Binds:** NFR/PRD §1（繁體中文 UI）
- **Prevents:** 提前引入 i18n 框架；文案语言混排
- **Rule:** UI 字符串直接繁體中文硬编码，不建 i18n 层；题目内容语言不限（原样存取渲染）

### AD-11 — Feature 单向依赖，跨 feature 组合发生在路由层

- **Binds:** 全部 feature（book/bank/practice/agent/goals/print/settings/admin）
- **Prevents:** feature 互相 import 形成环（如 bank⇄book 的"已在学习本"徽章）；revalidate 路径字符串漂移；跨用户数据泄漏（IDOR）
- **Rule:** 依赖必须是 DAG：`app → features → (db | lib)`，feature 间只可单向调用对方 `index.ts` 导出；**页面需要两个 feature 的数据时，由 `src/app` 路由分别取数后在页面层组合**（如题库列表的"已在学习本"徽章：路由层调 `book.isInBook` + `bank.listQuestions`），禁止为组合数据建立 feature↔feature 反向调用；每个 feature 导出自己的 `revalidateKeys` 常量，消费方 import 常量而非手写字符串；`queries.ts` 全部函数以 session 的 `userId` 为入参并过滤——**不存在无 userId 谓词的表级读函数**（NFR-4 的执行点）

### AD-12 — 智能推荐：规则预筛 + LLM 重排，物化快照 + 规则回退

- **Binds:** FR-9（智能推荐）
- **Prevents:** 首页渲染等待 LLM（请求时延迟）；LLM 故障/超时把推荐变空转；推荐效果不可评估；embedding 表面相似误配（文本向量抓"都讲鸡兔"，抓不住"同解法"）
- **Rule:** 候选集由**规则**生成（年级 + FR-7 考点标签 + 掌握状态，确定性排序：未掌握 > 未收录 > 已收录未消灭）；**LLM 只做候选集内的重排与推荐理由**（structured output、仅服务端、模型走 env）——LLM 永远不在无候选集的情况下凭空荐题；结果物化于 `recommendations(user_id, question_id, rank, reason, basis, generated_at)`（`goals` feature 所有），在 attempt / 目标 / 题库变更后经 `after()` 重算，首页**只读快照**；LLM 失败或快照缺失 → 按规则序渲染并标注"规则推荐"；展示与点击落 impression/click 记录（M3/C2 的评估基线）。v1 不引 embedding/pgvector（revisit 见 Deferred）

## Consistency Conventions

| Concern | Convention |
| --- | --- |
| 命名 | feature 目录 kebab-case；DB 表/列 snake_case（表复数）；TS 类型/函数 camelCase，组件 PascalCase；Server Action 动词开头（`createBook`, `recordAttempt`） |
| 数据与格式 | 主键 UUID（db 生成）；时间一律 `timestamptz`（UTC 存储、前端本地化显示）；金额无；错误形态：Server Action 返回 `{ ok: false, error: string }` 判别联合，不向客户端抛原始异常；AI 结构化输出 schema 与 DB 写入 DTO 分离 |
| 状态与横切 | 服务端状态=RSC 直查 + `revalidatePath`（路径常量来自 feature 导出的 `revalidateKeys`）；客户端交互态=useState（不引全局状态库）；配置只经 `src/env.ts`（zod 校验）；日志=Vercel logs + `console` 结构化前缀 `[ai]` `[auth]` `[storage]`；鉴权会话经 Better Auth server client 获取 |

## Stack

| Name | Version |
| --- | --- |
| Next.js | 16（16.4.x Active LTS，App Router） |
| TypeScript | 5.x strict |
| React | 19（随 Next 16） |
| Tailwind CSS | 4 |
| better-auth | 1.7+（Google provider，Drizzle adapter） |
| drizzle-orm / drizzle-kit | latest（PG dialect） |
| ai（Vercel AI SDK） | 7（Node 22+） |
| 渲染 | react-markdown + remark-gfm + remark-math + rehype-katex + mermaid（客户端 dynamic import） |
| 存储 | @aws-sdk/client-s3 + @aws-sdk/s3-request-presigner（R2 S3 API） |
| 数据库托管 | Neon（免费档） |
| 对象存储 | Cloudflare R2（免费档） |

## Structural Seed

```text
math-champion/
  src/
    app/               # 路由：(auth) 登录、/(user) 首页/学习本/题库/练习/列印、/admin
    features/
      auth/            # Better Auth 装配、角色
      goals/           # 目标/倒计时/推荐（FR-6..9）
      book/            # 学习本/导入/红绿灯展示（FR-10..15）
      agent/           # AI 提取会话与确认卡（FR-16..20）
      practice/        # 出题/作答/掌握状态机（FR-21..28）
      print/           # 列印练习与批改（FR-29..32，客户端打印视图）
      bank/            # 题库浏览/导入/投票/管理员维护（FR-33..37）
      settings/        # 阈值等用户设置（FR-14 阈值）
    lib/ai/            # AD-5 唯一 AI 接缝
    lib/storage/       # AD-6 唯一存储接缝
    lib/auth/          # AD-4 装配（thin, over features/auth）
    db/                # drizzle client + schema 聚合 + migrations/
    components/        # QuestionMarkdown、红绿灯、原型对齐的基础 UI
    env.ts             # zod 校验的唯一 env 入口
```

```mermaid
flowchart LR
    subgraph Vercel
      UI[Next.js RSC + Server Actions]
      RH[Route Handlers: AI 流式 / presign]
    end
    UI --> PG[(Neon Postgres)]
    RH --> GLM[BigModel GLM\n4.6V-Flash / 4.7-Flash]
    UI -- presigned PUT/GET --> R2[(Cloudflare R2)]
    UI --> AUTH[Google OAuth]
```

## Capability → Architecture Map

| Capability（PRD） | Lives in | Governed by |
| --- | --- | --- |
| FR-1/2 登录与引导 | features/auth, middleware | AD-4 |
| FR-3..5 管理端题库维护 | features/bank（admin 面） | AD-3/4（proxy+layout 双层门禁）/9 |
| FR-6..9 目标/倒计时/推荐 | features/goals | AD-3, AD-8（未掌握优先）, AD-12（混合推荐） |
| FR-10..15 学习本与红绿灯 | features/book + features/practice 状态机 | AD-7/8/9 |
| FR-16..20 Agent 提取/确认 | features/agent + lib/ai | AD-5/7, FR-19 HITL |
| FR-21..28 出题/练习/自报 | features/practice + lib/ai | AD-5/8 |
| FR-29..32 列印练习 | features/print（客户端打印视图） | AD-7/8（同一 mutation） |
| FR-33..37 社群题库与分离 | features/bank | AD-9, AD-4（admin 门禁） |
| NFR-2 渲染性能 | components 懒加载管线 | AD-7 |
| NFR-3 AI 质量 | lib/ai 结构化输出+自检 | AD-5 |

## Deferred

- **测试策略**：v1 仅对掌握状态机（AD-8）与 AI 适配器（AD-5）写单元测试；e2e 待 UI 稳定后议。revisit：首个 epic 完成。
- **服务端 PDF 生成存 R2**：v1 用浏览器打印（已验证）。revisit：家长反馈"另存 PDF"体验不足时。
- **可观测性/告警**：Vercel logs 即可。revisit：出现 ≥15 分钟事故按 AGENTS.md 记 Gotchas 时。
- **AI 限流与用量护栏**：GLM Flash 免费档 + 仅登录用户可触发。revisit：用量异常或升级付费模型时。
- **子账号/家长角色分离、i18n 框架、列表虚拟化、备份策略**：v1 不做（PRD 非目标或 stakes 不需要）。备份 revisit：题库内容成规模时（Neon branch 可作临时快照）。
- **Rate limiting 细则、CI 门禁扩充（lint/type/test 入 Makefile GATES）**：随首个代码 commit 按 AGENTS.md 锁步规则落地。
- **推荐语义检索（pgvector）与"找同类题"**：AD-12 的规则+LLM 重排不够用时再上（Neon 支持 pgvector，无新基建）；先以 impression/click 数据验证 LLM 重排的有效性。
- **推荐效果分析**：impression/click v1 只落库不建面板；攒两周数据后再议。
