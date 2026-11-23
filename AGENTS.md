# AGENTS.md

Guidance for AI agents working in this repository. The operating loop is the
solo-owner + agent dev workflow: see `docs/agents/workflow.md`.

## What this is

A math practice/challenge project (truth from README, 2026-11-23). Stack:
**Next.js 16 (App Router) + TypeScript strict + Tailwind v4**, deployed on
Vercel; Neon Postgres + Drizzle ORM; Better Auth (Google); AI via BigModel
GLM; files on Cloudflare R2. Architecture invariants live in
`docs/architecture/math-champion/architecture-math-champion.md`
(the spine, AD-1..12) — binding for all code. Repo shape: single package,
single context (the Next.js app sits at the repo root). Coordination is
docs-as-coordination: planning state lives in committed files on `main` (the
`.scratch/` board), never in chat history or uncommitted local files.

## Repo layout

```
AGENTS.md                    ← this file: repo brain
README.md                    ← public blurb (minimal)
src/
  app/                       ← 路由壳（页面组装 feature 组件，不放业务逻辑）
  features/<domain>/         ← 领域切片：schema.ts + queries.ts + actions.ts + index.ts
  lib/{auth,ai,storage}/     ← 横切接缝（见 Architecture）
  db/                        ← drizzle client + schema 聚合 + migrations/
  env.ts                     ← 唯一环境变量入口（zod 校验）
  proxy.ts                   ← 会话存在性检查（Next 16 proxy，非权限边界）
.env.example                 ← 环境变量样例（真实值在 Vercel env / 本地 .env.local）
docs/
  deployment.md              ← 部署与本地启动实操手册（四把钥匙/Vercel/运维）
  agents/
    workflow.md                ← process contract: epic lifecycle, worktrees, claims
    issue-tracker.md           ← the .scratch/ board conventions (the tracker)
    triage-labels.md           ← triage roles as board Status strings
    domain.md                  ← glossary/ADR reading rules (files created lazily)
.scratch/
  phase-1/roadmap.md         ← the board: one row per epic, never pre-filed
package.json                 ← scripts + gate 编排（npm run spec = every gate）
scripts/check-gate-sync.sh   ← gate-sync implementation
.github/workflows/ci.yml     ← CI mirror of `npm run spec`
docs/
  product/                   ← PRD 及 addendum/评审/memlog（prd-{slug}/）+ initiative 工单
  architecture/              ← 架构 spine 及评审/memlog（{slug}/）
  reviews/                   ← 集成代码评审
  deployment.md              ← 部署与本地启动实操手册（钥匙/Vercel/运维）

Declared homes（artifact class → 住址；懒创建）：
  brief → docs/product/brief-{name}/ · UX → docs/design/（DESIGN.md+EXPERIENCE.md；
  当前交互基线=throwaway/prototype-ui-walkthrough 分支原型）· PRD →
  docs/product/prd-{slug}/ · 架构 spine → docs/architecture/{slug}/ ·
  ADR → docs/adr/ · 术语表 → 根 GLOSSARY.md · 工单 → .scratch/

_bmad/                       ← BMad 脚本基建——仓库唯一获准的工具目录
                                （owner 批准 2026-11-23）；工具产物一律落 docs/ 的
                                declared homes，工具不自带输出基建
```

## Commands

```
npm run spec           # every gate, CI-mirrored order; nonzero on first failure
npm run gate-sync      # run one gate (same entry the spec chain uses)
npm run dev            # next dev（Turbopack）
npm run build          # next build
npm run lint           # eslint（flat config）
npm run typecheck      # tsc --noEmit
npx drizzle-kit generate   # 由 src/db/schema.ts 生成迁移
npx drizzle-kit migrate    # 应用迁移到 DATABASE_URL
npm run db-contract        # generate + git diff 校验迁移与 schema 无漂移
```

Gates run today (2026-11-23):

<!-- gates:begin — keep in sync with package.json `spec` chain and CI (ci.yml runs `npm run spec`) -->
1. gate-sync — AGENTS.md gate list ⇄ package.json `spec` chain ⇄ CI mirror stay in lockstep
2. lint — eslint 零告警
3. typecheck — tsc --noEmit 零错误
4. test — vitest run 全过（掌握状态机 + AI 生成 mock 测试）
5. db-contract — drizzle-kit generate 后 `git diff --exit-code` 迁移与 schema 无漂移
<!-- gates:end -->

Keep in sync with CI: `.github/workflows/ci.yml` runs `npm run spec` — same
steps, same order. A gate change lands in all three places in one commit.

## Architecture

Stack: Next.js 16 App Router, server-first modular monolith. The ONE seam for
each cross-cutting concern (invariants in the spine, AD-1..12):

- **Auth** → `src/lib/auth`（Better Auth：Google 社交 + 邮箱密码双通道；role 门禁在 /admin layout 与 admin Server Actions 复查，`src/proxy.ts` 只做会话存在性检查）
- **Data access** → `src/db`（Drizzle client + schema 聚合）；每 feature 的读写只在其 `features/<domain>/queries.ts|actions.ts`，feature 间只经 `index.ts` 导出、单向依赖（AD-11）
- **Provider/AI** → `src/lib/ai`（AI SDK 7 → BigModel GLM，模型名走 env；结构化输出+自检，仅服务端）
- **File storage** → `src/lib/storage`（R2 单桶 presigned PUT / 桶自定义域名读）
- **State mutation** → Server Actions（`features/<domain>/actions.ts`）；掌握状态唯一状态机在 `practice`（AD-8），attempts append-only
- **Config** → `src/env.ts`（zod 校验的唯一 env 入口，服务端专用）

## Conventions

Enforced conventions only — each with its gate or check:

- **Board is the only tracker** — planning state lives in committed
  `.scratch/` files on `main`, not GitHub Issues; enforced by review plus the
  cross-session rules in `docs/agents/workflow.md`.
- **Gate sequence lockstep** — the AGENTS.md gate list, the `package.json`
  `spec` script chain, and CI stay identical; enforced by the `gate-sync` gate.
- **Server-first** — mutations only via Server Actions; no third business API
  beyond AI-stream / presign Route Handlers; enforced by review (AD-1).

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

- **AI agent 会话里裸 `npm`/`npx`/`node` 会挂**（incident 2026-11-23）：zcode/zsh
  启动脚本注入的 nvm 懒加载别名在非交互 shell 报 `command not found:
  _nvm_lazy_load`（owner 自己的终端正常）。规则：agent 会话一律显式
  `/opt/homebrew/bin/{npm,npx,node}`；owner 终端不受影响。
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
- **npm 11.3 arborist 对 better-auth⇄vitest 的 peerOptional 解析会假失败**（incident
  2026-11-23）：引入 vitest 时 `npm install` 报 peer 冲突，`npm install
  --legacy-peer-deps` 一次后 lockfile 稳定，此后普通 install 可用。CI 的 `npm ci`
  按 lockfile 装，不受影响；新 worktree 首次 bootstrap 若遇同类报错，同样加
  `--legacy-peer-deps` 一次即可。
- **create-next-app 会覆写既有文件的 repo brain**（2026-11-23）：CNA 自带
  `AGENTS.md`/`README.md`/`.gitignore`，并入非空仓库时必须 exclude 这三者并
  `git diff AGENTS.md` 校验——本次 CNA 的 agent-rules 块曾整个覆盖本文件，
  从 git 恢复后与 Next 块合并共存。规则：向非空仓库引入脚手架，先列冲突清单再 rsync。

## Agent skills

### Workflow

Epic lifecycle, routing ladder, worktree + claim discipline:
`docs/agents/workflow.md`.

### Issue tracker

Local markdown board under `.scratch/` (not GitHub Issues):
`docs/agents/issue-tracker.md`.

### Triage labels

The five canonical roles map to board `Status:` strings; done =
`done <date> — <commits>`: `docs/agents/triage-labels.md`.

### Domain docs

Single-context: root `GLOSSARY.md` + `docs/adr/`, created lazily:
`docs/agents/domain.md`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
