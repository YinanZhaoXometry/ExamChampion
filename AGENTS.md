# AGENTS.md

Guidance for AI agents working in this repository.

## What this is

A math practice/challenge project (truth from README, 2026-11-23). Stack:
**Next.js 16 (App Router) + TypeScript strict + Tailwind v4**, deployed on
Vercel; Neon Postgres + Drizzle ORM; Better Auth (Google); AI via BigModel
GLM; files on Cloudflare R2. Architecture invariants live in
`docs/architecture/math-champion/architecture-math-champion.md`
(the spine, AD-1..12) — binding for all code. Repo shape: single package,
single context (the Next.js app sits at the repo root).

## Repo layout

```
AGENTS.md                    ← this file: repo brain
GLOSSARY.md                  ← canonical domain glossary (ubiquitous language)
README.md                    ← public blurb (minimal)
src/
  app/                       ← 路由壳（页面组装 feature 组件，不放业务逻辑）
  features/transitions/      ← 学习状态变更深模块（recordAttempt / updateGuidance / curateStudyBook：单事务 + 缓存失效 + after() 推荐重算）
  features/<domain>/         ← 领域切片：schema.ts + queries.ts + writers.ts + actions.ts + index.ts
  lib/{auth,ai,storage}/     ← 横切接缝（见 Architecture）
  db/                        ← drizzle client + schema 聚合 + migrations/
  env.ts                     ← 唯一环境变量入口（zod 校验）
  proxy.ts                   ← 会话存在性检查（Next 16 proxy，非权限边界）
.env.example                 ← 环境变量样例（真实值在 Vercel env / 本地 .env.local）
docs/
  deployment.md              ← 部署与本地启动实操手册（四把钥匙/Vercel/运维）
  product/                   ← PRD 及 addendum/评审/memlog（prd-{slug}/）+ initiative 工单
  architecture/              ← 架构 spine 及评审/memlog（{slug}/）
  reviews/                   ← 集成代码评审
package.json                 ← scripts + gate 编排（pnpm run spec = every gate）+ packageManager（pnpm 版本唯一来源）
pnpm-lock.yaml               ← 唯一 lockfile（无 package-lock.json；registry 无关）
scripts/check-gate-sync.sh   ← gate-sync implementation
.github/workflows/ci.yml     ← CI mirror of `pnpm run spec`

_bmad/                       ← BMad 脚本基建——仓库唯一获准的工具目录
                                （owner 批准 2026-11-23）；工具产物一律落 docs/，
                                工具不自带输出基建
```

## Commands

```
pnpm install           # 装依赖（lockfile 变更后；CI 同款加 --frozen-lockfile）
pnpm run spec           # every gate, CI-mirrored order; nonzero on first failure
pnpm run gate-sync      # run one gate (same entry the spec chain uses)
pnpm run dev            # next dev（Turbopack）
pnpm run build          # next build
pnpm run lint           # eslint（flat config）
pnpm run typecheck      # next typegen（生成路由类型）+ tsc --noEmit
pnpm exec drizzle-kit generate   # 由 src/db/schema.ts 生成迁移
pnpm exec drizzle-kit migrate    # 应用迁移到 DATABASE_URL
pnpm run db-contract        # generate + git diff 校验迁移与 schema 无漂移
```

Gates run today (2026-11-29):

<!-- gates:begin — keep in sync with package.json `spec` chain and CI (ci.yml runs `pnpm run spec`) -->
1. gate-sync — AGENTS.md gate list ⇄ package.json `spec` chain ⇄ CI mirror stay in lockstep
2. lint — eslint 零告警
3. typecheck — next typegen + tsc --noEmit 零错误（路由类型须先生成，见 Gotchas）
4. test — vitest run 全过（掌握状态机 + AI 生成 mock 测试）
5. db-contract — drizzle-kit generate 后 `git diff --exit-code` 迁移与 schema 无漂移
<!-- gates:end -->

Keep in sync with CI: `.github/workflows/ci.yml` runs `pnpm run spec` — same
steps, same order. A gate change lands in all three places in one commit.

## Architecture

Stack: Next.js 16 App Router, server-first modular monolith. The ONE seam for
each cross-cutting concern (invariants in the spine, AD-1..12):

- **Auth** → `src/lib/auth`（Better Auth：Google 社交 + 邮箱密码双通道；role 门禁在 /admin layout 与 admin Server Actions 复查，`src/proxy.ts` 只做会话存在性检查）
- **Data access** → `src/db`（Drizzle client + schema 聚合）；每 feature 的读写只在其 `features/<domain>/queries.ts|writers.ts|actions.ts`，feature 间只经 `index.ts` 导出、单向依赖（AD-11，`app → transitions → {agent,bank,book,goals,practice,print,settings}`）
- **Provider/AI** → `src/lib/ai`（AI SDK 7 → BigModel GLM，模型名走 env；结构化输出+自检，仅服务端）
- **File storage** → `src/lib/storage`（R2 单桶 presigned PUT / 桶自定义域名读）
- **State mutation** → 跨切片学习状态变更统一经 `features/transitions` 的 3 个 Server Actions（`recordAttempt` / `updateGuidance` / `curateStudyBook`）单事务编排 + 缓存失效 + `after()` 推荐快照重算；叶节点动作保留在 `features/<domain>/actions.ts`；掌握状态唯一状态机在 `practice`（AD-8），attempts append-only
- **Config** → `src/env.ts`（zod 校验的唯一 env 入口，服务端专用）

## Conventions

Enforced conventions only — each with its gate or check:

- **Gate sequence lockstep** — the AGENTS.md gate list, the `package.json`
  `spec` script chain, and CI stay identical; enforced by the `gate-sync` gate.
- **Server-first** — mutations only via Server Actions; no third business API
  beyond AI-stream / presign Route Handlers; enforced by review (AD-1).
- **pnpm only** — 包管理器唯一为 pnpm，版本钉在 `package.json` 的
  `packageManager`（本机 / GitHub CI 同读此值）；唯一 lockfile 是 `pnpm-lock.yaml`，
  `package-lock.json` 不得回流。pnpm 隔离布局不暴露传递依赖：import 了谁就声明谁，
  别用 `shamefully-hoist` 掩盖。依赖的安装脚本默认不执行，确需执行的加进
  `package.json` 的 `pnpm.onlyBuiltDependencies`（现仅 esbuild）。enforced by
  typecheck（幽灵依赖即红）+ CI 的 `--frozen-lockfile`（package.json 与 lockfile
  漂移即红）。

## State truth

Environment variables — owner file `src/env.ts`（校验入口），样例
`.env.example`，真实值在 Vercel env / 本地 `.env.local`（不入库）：

- `DATABASE_URL` — Neon Postgres 连接串（AD-3）
- `BETTER_AUTH_SECRET` — Better Auth 会话签名密钥（AD-4）
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` — Google OAuth（AD-4）
- `R2_ACCOUNT_ID` / `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY` / `R2_BUCKET` — R2 S3 API 凭据（AD-6）
- `R2_PUBLIC_BASE_URL` — 桶自定义域名，**确定后不再更换**（URL 持久化在 Markdown 内，AD-6）
- `AI_API_KEY` / `AI_BASE_URL` / `AI_VISION_MODEL` / `AI_TEXT_MODEL` — BigModel GLM（AD-5，升级模型只改 env）

Persisted keys（表）— owner file `src/db/schema.ts`（聚合），当前：

- Better Auth 核心：user（扩展 `role` 列）/session/account/verification（`features/auth/schema.ts`）
- bank：questions/question_tags/tags/votes（`features/bank/schema.ts`）
- settings：user_settings（`features/settings/schema.ts`）
- goals：exam_goals/recommendations/reco_events（`features/goals/schema.ts`）
- practice：attempts/question_mastery/question_variants（`features/practice/schema.ts`）
- book：books/book_items（`features/book/schema.ts`）

业务表随对应 epic 落地并登记于此。

## Gotchas

- **AI agent 会话里裸 `node`/`npm`/`npx` 会挂**（incident 2026-11-23）：zcode/zsh
  启动脚本注入的 nvm 懒加载别名在非交互 shell 报 `command not found:
  _nvm_lazy_load`（owner 自己的终端正常）。裸 `pnpm` 不受影响（走
  `~/Library/pnpm/pnpm`，并按 `packageManager` 自动切到钉住的版本）；项目命令一律
  用 `pnpm`，`pnpm run gate-sync` 内部经 `sh` 调 node 也不受影响。确实需要
  node/npm/npx 时显式 `/opt/homebrew/bin/{node,npm,npx}`；owner 终端不受影响。
- **并行 Lane 各自生成 drizzle 迁移会在合并时对撞**（incident 2026-11-23）：
  Lane A/B 各从自己的分支基态 generate 出编号相同的 `0000_*` 迁移与 journal，
  合并时 `meta/_journal.json` add/add 冲突且两边 schema 快照互不兼容。规则：
  **每条 Lane 落地自己的迁移文件没问题，merger 在合并第二条 Lane 时删掉
  `src/db/migrations/` 全部内容，从合并后的聚合 schema 重新 generate 一份**
  （生产库存在之前成立；此后迁移只允许串行生成）。drizzle-kit 会把
  `src/db/index.ts` 一并求值，其顶层 `env()` 需要全部密钥——CI 里跑 generate
  前先 `set -a; source .env.local; set +a` 或等价注入。
- **Lane 间契约错位用"调用点适配"解决**（incident 2026-11-23）：后合并的
  Lane（B）按自己声明的 stub 签名写调用点，与先合并 Lane（A）的真实导出
  （更丰富的类型）typecheck 冲突。规则：stub 一律以"真实实现方"为准——merger
  改后合并方的调用点，不改先合并方的导出面。
- **pnpm 隔离布局会把幽灵依赖变成 typecheck 错误**（incident 2026-11-29，npm→pnpm
  迁移）：三个 `*.test.ts` 直接 `import type … from "@ai-sdk/provider"`，但它只是
  `ai` 的传递依赖——npm 平铺布局下碰巧可解析，换 pnpm 后
  `TS2307: Cannot find module '@ai-sdk/provider'`。规则：import 了谁就把谁写进
  package.json（已加 devDependency，版本跟 `ai` 钉的 `@ai-sdk/provider` 同版），
  不要用 `shamefully-hoist` / `node-linker=hoisted` 掩盖。附带作废：原 npm 11.3
  arborist 对 better-auth⇄vitest 的 peerOptional 假失败（incident 2026-11-23，靠
  `--legacy-peer-deps` 绕过）在 pnpm 下不存在，该 workaround 不再需要。
- **Vercel 选 pnpm 版本不看 `packageManager`，看 lockfile 的 `lockfileVersion`**
  （2026-11-29，web-verified）：不开 Corepack 时 `lockfileVersion: '9.0'` → Vercel
  用 pnpm 9/10 安装；要让它精确用钉住的版本，需在 Vercel 项目环境变量加
  `ENABLE_EXPERIMENTAL_COREPACK=1`。这是 `packageManager` 钉 **10.x** 而非最新的
  12.x 的原因——pnpm 12 实测仍写 `lockfileVersion: '9.0'`，Vercel 文档的映射表最高
  只到 pnpm 10，钉 11/12 会造成本机新、Vercel 旧的大版本错位。规则：升 pnpm 大
  版本前先开 Vercel Corepack 并验证一次 Preview 部署。
- **typecheck 门依赖 Next 生成的路由类型**（2026-11-29 修复）：`LayoutProps<"/">` /
  `PageProps` 等全局类型由 Next 生成在 `.next/types/`（gitignored），冷检出的 CI 没有
  任何构建产物，裸 `tsc --noEmit` 必报 `TS2304: Cannot find name 'LayoutProps'`——本地
  能过只是因为有历史产物（main 上 CI 失败的根因，run 45207311253）。规则：
  `typecheck` 脚本 = `next typegen && tsc --noEmit`，不要改回裸 tsc；怀疑本地
  typecheck 结果时，先移走 `.next/` 再跑一次，复现 CI 视角。
- **create-next-app 会覆写既有文件的 repo brain**（2026-11-23）：CNA 自带
  `AGENTS.md`/`README.md`/`.gitignore`，并入非空仓库时必须 exclude 这三者并
  `git diff AGENTS.md` 校验——本次 CNA 的 agent-rules 块曾整个覆盖本文件，
  从 git 恢复后与 Next 块合并共存。规则：向非空仓库引入脚手架，先列冲突清单再 rsync。

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
