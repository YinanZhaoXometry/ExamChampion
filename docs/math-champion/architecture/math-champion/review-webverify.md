# Architecture Spine Review — Web-Verification Lens

- **Reviewed:** architecture-math-champion.md (spine, 2026-11-23 draft) against prd-math-champion.md
- **Lens:** verify that every committed decision is web-researched or reality-checked, not asserted from training data. Scope = the 5 claims the author did **not** verify (plus a sweep for anything the spine binds that could be stale).
- **Date:** 2026-11-23 (all checks performed today)
- **Scope note:** claims the author already web-verified (Next 16.4.x LTS, AI SDK 7 / Node 22+, Better Auth 1.7+ Google + Drizzle adapter, GLM-4.6V-Flash / GLM-4.7-Flash on bigmodel.cn, Neon free tier) were not re-checked.

## Verdict

**PASS with 2 must-fix edits.** All five unverified decisions are real, current practice — none is broken or dead. But two bindings are stale or trap-prone as written: (1) the spine binds Next.js "middleware" for the admin gate, which Next.js 16 officially deprecated and renamed to `proxy.ts`; (2) AD-6 binds `r2.dev` public reads, which Cloudflare's own docs say is rate-limited and "not intended for production usage", and the URLs get persisted into Markdown content, making a later switch costly. Both fixes are one-line edits to the spine.

## Per-claim results

| # | Claim | Result | Evidence |
| --- | --- | --- | --- |
| 1 | Tailwind CSS v4 + Next.js 16 | **Confirmed, with Turbopack watch item** | [Tailwind Next.js guide](https://tailwindcss.com/docs/guides/nextjs), [compatibility docs](https://tailwindcss.com/docs/compatibility) |
| 2 | react-markdown + remark-math + rehype-katex + mermaid | **Confirmed current practice** | [react-markdown repo](https://github.com/remarkjs/react-markdown) (official remark-math + rehype-katex example), [rehype-katex](https://github.com/remarkjs/remark-math) |
| 3 | @aws-sdk/client-s3 + s3-request-presigner → R2 presigned PUT | **Confirmed, matches official Cloudflare guidance** | [R2 presigned URLs](https://developers.cloudflare.com/r2/api/s3/presigned-urls), [R2 aws-sdk-js-v3 example](https://developers.cloudflare.com/r2/examples/aws/aws-sdk-js-v3) |
| 4 | Vercel Hobby for a hobby Next.js app with env vars | **Confirmed, non-commercial-only tripwire** | [Vercel Hobby docs](https://vercel.com/docs/plans/hobby), [Vercel limits](https://vercel.com/docs/limits), [Fair Use Guidelines](https://vercel.com/docs/fair-use-policy) |
| 5 | Better Auth middleware route protection | **Pattern confirmed, but Next 16 renamed middleware → proxy** | [Better Auth Next.js integration](https://better-auth.com/docs/integrations/next) (Next 16 section), [Next.js middleware-to-proxy doc](https://nextjs.org/docs/messages/middleware-to-proxy) |

## Findings

### F1 — HIGH (stale binding): Next.js 16 deprecated `middleware.ts` → `proxy.ts`; spine says "middleware" in three places

Next.js 16 officially renamed the file convention from `middleware.ts` to `proxy.ts` — the old convention still works (deprecation warning, Edge runtime), but it is deprecated and the ecosystem (including Better Auth's own Next.js 16 integration docs, which now cover "middleware is now called proxy") has moved. The spine binds the old name in:

- **AD-4 Rule:** "`/admin*` 由 middleware 校验 role"
- **Invariants diagram:** `A --> J[middleware: admin 门禁]`
- **Capability map:** "FR-1/2 登录与引导 | features/auth, middleware"

This is not broken today, but it is exactly the kind of "asserted from training data" staleness this lens exists to catch: an epic implementing AD-4 would scaffold a deprecated convention and fight warnings from day one.

**Fix:** replace "middleware" with "proxy（`proxy.ts`，Next 16 命名）" in AD-4, the diagram node label, and the capability map row. Semantics unchanged.

### F2 — MEDIUM (semantics of the gate): "middleware/proxy 校验 role" over-promises what the canonical pattern can do

Better Auth's documented Next.js pattern for middleware/proxy protection is a **cookie-existence check only** — `getSessionCookie(request)` from `better-auth/next-js` — because the session cookie's existence is not a valid session and a DB lookup is unavailable on the Edge runtime. Role cannot be gated by cookie existence alone; Better Auth's own guidance is: cheap existence check in middleware/proxy for redirects, **full `auth.api.getSession({ headers })` validation server-side** on every protected page/action. The spine's AD-4 parenthetical "（服务端二次校验不省）" already gestures at this, but "由 middleware 校验 role" as written invites an implementation that treats middleware as the real gate.

Two ways to make AD-4 exact:

1. **Canonical (recommended):** proxy does existence-check redirect; **the role check lives in the `/admin` layout + every admin Server Action/Route Handler** via `auth.api.getSession()` (a session with `role: 'admin'` claim).
2. **Alternative:** Next.js 16's `proxy.ts` runs on the Node.js runtime, so a DB lookup is technically possible there — but this is non-canonical for Better Auth and couples the edge/proxy layer to the DB.

**Fix:** rewrite AD-4's rule line to: "proxy（原 middleware）仅做 `getSessionCookie()` 存在性重定向；admin 角色校验在 `/admin` layout 与全部 admin Server Actions 经 `auth.api.getSession()` 服务端判定，proxy 判定不得视为授权。"

### F3 — MEDIUM (trap): AD-6 binds `r2.dev` public reads; Cloudflare explicitly says r2.dev is not for production, and the URLs are persisted into content

Cloudflare's docs are unambiguous: `r2.dev` managed public access "has a variable rate limit applied to it" and "is not intended for production usage"; the recommended production path is a **custom domain bound to the bucket** (free, requires the domain's DNS zone on Cloudflare). This matters more than usual here because the spine's AD-7 says image URLs are **inlined into the Markdown content that is stored in Postgres** ("图片以 R2 URL 内联"). If v1 ships on `r2.dev` URLs and the app outgrows the variable rate limit (every student's rendered question page hits it), the migration is not a config flip — every stored 题干/解析 row contains baked-in URLs that need rewriting.

**Fix:** change AD-6's rule to "读取走 R2 桶绑定的自定义域名（Cloudflare zone），URL 直接进 Markdown" and keep `r2.dev` only for local dev. Zero cost, removes the rate-limit ceiling and the future data migration. (Egress is free either way; Class B read operations still count against free-tier limits.)

### F4 — LOW (watch item): Tailwind v4 + Next.js 16 works, but Turbopack-specific bugs are live

Tailwind v4 is the current, supported pairing for Next.js 16 (`@tailwindcss/postcss` + `@import "tailwindcss"`, CSS-first `@theme` config, no `tailwind.config.js`). However, Next 16 defaults to Turbopack, and Turbopack-specific Tailwind bugs are being reported and fixed in this window: a Tailwind v4.1.18 + Next 16 Turbopack build failure (Next.js issue #88443) and a March 2026 report of arbitrary-value classes (`w-[300px]`) not rendering under Turbopack. Not a blocker; just pin current versions at scaffold time and keep the PostCSS plugin config exactly per the official guide (most "styles not applying" reports are config-shape mistakes).

**Fix (optional):** add one line to AD-2: "Tailwind v4 经 `@tailwindcss/postcss` + CSS-first 配置；脚手架时锁定当前小版本（Turbopack 兼容 bug 活跃窗口）。"

### F5 — INFO (confirmations + implementation pitfalls worth one line each in the spine)

- **Math markdown pipeline (claim 2):** react-markdown + remark-gfm + remark-math + rehype-katex is exactly the canonical 2026 pipeline (the react-markdown README ships this example). Two classic pitfalls belong in AD-7's rule text: (a) **KaTeX CSS must be imported** (`katex/dist/katex.min.css`) or math renders as unstyled HTML; (b) plugin **order** matters (remark-math before rehype-katex).
- **Mermaid integration shape:** mermaid is *not* a remark/rehype plugin in the standard pipeline — current client-side practice is a custom `code` component detecting `language-mermaid` blocks that dynamically imports `mermaid` and calls `mermaid.initialize()` / `mermaid.render()` in `useEffect` (with `ssr:false`-style guarding). The alternative, `rehype-mermaid`, is async (needs react-markdown's `MarkdownHooks`/`MarkdownAsync`) and its **default strategy shells out to a Playwright headless browser** — a trap on Vercel serverless. The spine's "客户端 dynamic import" wording already points at the right shape; making it explicit ("mermaid 以自定义 code 渲染器接入，不引 rehype-mermaid 服务端渲染") would prevent an agent from picking the Playwright path.
- **R2 presign (claim 3):** the AWS SDK v3 pattern matches Cloudflare's official aws-sdk-js-v3 example exactly: `S3Client({ region: "auto", endpoint: https://<account>.r2.cloudflarestorage.com, credentials })` + `getSignedUrl(client, new PutObjectCommand(...), { expiresIn })`. Credentials must be **R2 API tokens** (generated in the R2 console), not Cloudflare account API tokens — a common first-hour mistake. The "use `aws4fetch` in Workers" advice in the docs applies to Workers only; on Vercel Node runtime the SDK is the right choice. Spine Stack table is correct as written.
- **Diagram nit:** the AD-6/diagram text "presigned PUT/GET" binds GET presigning, but reads are public (r2.dev/custom domain) — GET presign is unused. Harmless wording drift; suggest "presigned PUT" only.
- **Vercel Hobby (claim 4):** Hobby permits personal/non-commercial projects and env vars are ample (1,000 per environment per project, 64 KB total) — the PRD's explicit non-goal of 付费/订阅/计费 keeps this compliant. **Tripwire:** the moment the project monetizes at all, Fair Use requires Pro ($20/seat/mo). Also note Hobby **log retention is ~1 hour**, which slightly colors the spine's "可观测性 = Vercel logs" deferral (fine for v1, but logs are near-ephemeral). Function max duration on Hobby is 300 s — ample for GLM-Flash streaming/batch extraction, no trap.

## Sources

- [Tailwind CSS — Install with Next.js](https://tailwindcss.com/docs/guides/nextjs)
- [Tailwind CSS — Compatibility](https://tailwindcss.com/docs/compatibility)
- [Next.js — Renaming Middleware to Proxy (official)](https://nextjs.org/docs/messages/middleware-to-proxy)
- [Better Auth — Next.js integration (Next 16 / proxy, getSessionCookie)](https://better-auth.com/docs/integrations/next)
- [react-markdown (official remark-math + rehype-katex example)](https://github.com/remarkjs/react-markdown)
- [remark-math / rehype-katex](https://github.com/remarkjs/remark-math)
- [Cloudflare R2 — Presigned URLs](https://developers.cloudflare.com/r2/api/s3/presigned-urls)
- [Cloudflare R2 — aws-sdk-js-v3 example](https://developers.cloudflare.com/r2/examples/aws/aws-sdk-js-v3)
- [Cloudflare R2 — Public buckets (r2.dev rate-limited, dev-only)](https://developers.cloudflare.com/r2/buckets/public-buckets)
- [Cloudflare R2 — Limits ("not intended for production usage")](https://developers.cloudflare.com/r2/platform/limits)
- [Vercel — Hobby plan](https://vercel.com/docs/plans/hobby)
- [Vercel — Limits](https://vercel.com/docs/limits)
- [Vercel — Fair Use Guidelines](https://vercel.com/docs/fair-use-policy)
- [Mermaid + react-markdown + Next.js discussion](https://github.com/orgs/mermaid-js/discussions/4251)
- [Zudoku — Mermaid build-time vs client-side](https://zudoku.dev/docs/guides/mermaid)
