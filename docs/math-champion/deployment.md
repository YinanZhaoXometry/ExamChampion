# 部署与本地启动

> 面向 owner 的实操手册：本地跑起来看效果 → 配四把钥匙 → 上 Vercel。
> 环境变量语义以 `AGENTS.md`「State truth」为准，校验唯一入口 `src/env.ts`。

## 1. 本地启动（最小路径）

```bash
pnpm install                # 首次（包管理器固定 pnpm，版本见 package.json 的 packageManager）
cp .env.example .env.local # 占位值即可让 app 启动
pnpm run dev                # http://localhost:3000
```

占位值下你能看到：登录页、各路由的登录门禁（307 → /login）。
**要点登录、建表、用 AI/上传，必须配真实钥匙（下一节）。**

## 2. 四把钥匙（全部有免费档）

| 钥匙 | 哪里拿 | 拿什么 |
|---|---|---|
| **Neon Postgres** | [neon.tech](https://neon.tech)（免费档） | 建项目 → 复制连接串（带 `?sslmode=require`）→ `DATABASE_URL` |
| **Google OAuth**（可选——邮箱密码登录不需要它） | [console.cloud.google.com](https://console.cloud.google.com) | 建项目 → OAuth consent screen（External，测试用户加自己的 Gmail）→ 凭据 → OAuth 客户端 ID（Web 应用）→ **授权重定向 URI 填 `http://localhost:3000/api/auth/callback/google`**（部署后再补生产域名） |
| **Neon Postgres** | [neon.tech](https://neon.tech)（免费档） | 建项目 → 复制连接串（带 `?sslmode=require`）→ `DATABASE_URL` |
| **Cloudflare R2** | [dash.cloudflare.com](https://dash.cloudflare.com) → R2 | 建桶 → R2 API Token（勾 Object Read & Write，限定该桶）→ 拿 Account ID + Token 的 Access Key/Secret → **桶设置里绑一个自定义域名**（如 `assets.你的域名.com`，走 Cloudflare DNS，几分钟生效）→ `R2_PUBLIC_BASE_URL=https://该域名` |
| **BigModel GLM** | [bigmodel.cn](https://bigmodel.cn) | 注册 → API Keys → 新建 → `AI_API_KEY`（默认免费档 `glm-4.6v-flash`/`glm-4.7-flash`，够用） |

另生成一个会话密钥：

```bash
openssl rand -base64 32   # → BETTER_AUTH_SECRET
```

配好后的 `.env.local` 参考 `.env.example` 的键位。**钥匙不进 git**（已 ignore）。

> **最省事路径（2026-11-23 起）**：登录支持**邮箱密码**（不再强制 Google）。
> 只配 `DATABASE_URL` + `BETTER_AUTH_SECRET` 就能注册/登录，先玩起来；
> Google、R2、BigModel 之后随用随配。

## 3. 建表 + 演示账号 + 首次运行

```bash
pnpm exec drizzle-kit migrate  # 把 src/db/migrations 应用到 Neon
pnpm run seed:demo          # 创建演示账号 + 预置题库/学习本/目标/作答轨迹
pnpm run dev                # http://localhost:3000
```

**演示账号（预置了内容与轨迹）**：

```
邮箱：demo@mathchampion.app
密码：demo1234
角色：管理员（可进 /admin）
预置：12 标签、4 道公开题、HKMO 備戰本（3 题）、
      考试目标（113 天倒计时）、部分作答轨迹（红绿灯/连 2/3 进度可见）
```

脚本幂等，可安全重跑（`pnpm run seed:demo`）。

**把其他账号设为网站管理员**——Neon 控制台 SQL Editor：

```sql
UPDATE "user" SET role = 'admin' WHERE email = '邮箱';
```

（重新登录一次会话即生效。）

## 4. 各钥匙缺省时的功能降级

| 缺哪把 | 影响 |
|---|---|
| Neon | 无法登录/注册（账号存 PG）——其余全部不可用 |
| Google | 邮箱密码登录不受影响；仅少一个社交按钮 |
| R2 | 聊天传图 / 粘贴图片上传失败；纯文本功能不受影响 |
| BigModel | AI 识题、变式出题、聊天问答不可用；推荐自动回退「規則推薦」 |

## 5. 部署到 Vercel

1. **先决**：R2 桶自定义域名已定（AD-6：`R2_PUBLIC_BASE_URL` 进了题库 Markdown，**定了不再换**）；Neon 项目就绪。
2. Vercel → Add New Project → 导入 `YinanZhaoXometry/math-champion`（框架自动识别 Next.js）。
3. 环境变量：把 `.env.local` 同名键全部配进 Vercel（Production + Preview），**外加**：
   - `BETTER_AUTH_URL=https://你的生产域名`（Better Auth 回调基准）
4. Google Cloud Console 里给 OAuth 客户端**追加**生产重定向 URI：
   `https://你的生产域名/api/auth/callback/google`
5. 首次部署前对生产库跑一次迁移（本地指到生产 `DATABASE_URL`）：
   ```bash
   DATABASE_URL="<生产串>" pnpm exec drizzle-kit migrate
   ```
6. Deploy。之后 CI（`.github/workflows/ci.yml`）会在每次 push/PR 跑 `pnpm run spec` 五道门禁。

> **pnpm 版本**：Vercel 默认按 `pnpm-lock.yaml` 的 `lockfileVersion`（`9.0` → pnpm 9/10）选 pnpm，
> 不读 `package.json` 的 `packageManager`。想让 Vercel 精确用钉住的版本，在项目环境变量加
> `ENABLE_EXPERIMENTAL_COREPACK=1`（详见 AGENTS.md Gotchas）。

## 6. 日常运维备忘

- **迁移纪律**：合并Lane 后由 merger 统一 `drizzle-kit generate`（见 AGENTS.md Gotchas）；生产迁移永远手动、串行、先 Preview 后 Production。
- **备份**：Neon branch 可当快照用（题库成规模后建议定期 branch）。
- **换 AI 模型**：只改 env（`AI_VISION_MODEL`/`AI_TEXT_MODEL`），升级 GLM-5 系列同理。
- **日志**：Vercel Logs；代码内 `[ai]`/`[auth]`/`[storage]` 前缀是排查入口。
- **事故**：≥15 分钟的故障按 AGENTS.md 规则记 Gotchas。
