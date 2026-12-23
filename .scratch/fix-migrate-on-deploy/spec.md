# fix: migrations at deploy time — spec

Status: done

## The question (owner, 2026-12-23, verbatim)

「这个 migration 难道不是在部署的时候会自动跑吗？为什么还需要每次这样通过
连接串来跑？在 Vercel 部署的时候不能跑吗？添加到流水线里面？」

Asked while production was down: the push of 2026-12-22 auto-deployed
phases 11–15 (the git integration is connected), Neon still sat at 10
migrations, and `/list` answered with missing-column errors — the exact
code-ahead-of-database drift a deploy-time migration prevents.

## What it was

Migrations were manual by convention: `drizzle-kit` locally, the pooled URL
by hand, and the 2026-12-06–22 phases were held un-deployed deliberately
until their migrations ran. Nothing ran them at deploy time, and Vercel has
no release phase to do it.

## What changed

- `scripts/migrate-on-deploy.ts`: the migrations folder applied through the
  app's own driver settings (`prepare: false`, Neon pooler), forward-only and
  idempotent; on Vercel builds only; a build-time failure fails the build so
  the old deployment keeps serving (migrate first, then switch traffic). A
  missing build-time `DATABASE_URL` (a Vercel **Secret** — Secrets are
  runtime-only) warns and skips, naming the fix, instead of failing every
  build.
- `package.json`: `vercel-build` = `pnpm migrate:deploy && next build` (the
  script Vercel runs in place of `build`; local builds untouched), and
  `migrate:deploy` = the script above.
- AGENTS.md Commands: the two new scripts.

## What the owner must do to make it live

`DATABASE_URL` in Vercel is a Secret, so build-time migrations skip until it
is replaced by a normal env var (same value — the Neon pooled string — with
Secrets off, Production + Preview). Until then deploys stay green and
migrations stay manual.

## Comments

**2026-12-23, fix-actions-migrations (the owner: 「如果 Vercel 不能跑，那我在
GitHub Actions 里面还不能跑吗？」):** the pipeline gained the Actions leg —
`.github/workflows/ci.yml`: `checks` (test, typecheck, lint) on every push
and PR (the CI that had stood as an open question since 2026-12-22), and
`migrate` on main pushes after `checks` — the migrations folder applied to
the production database through the `DATABASE_URL` **repo secret**, which is
where the owner chose to keep the Neon string instead of un-Secreting the
Vercel var. `scripts/migrate-on-deploy.ts` now serves both runners: it
migrates whenever `DATABASE_URL` is in the environment (Actions with the
secret, or a Vercel build once the var is normal) and skips informatively
otherwise (local builds; a Vercel build whose var is still a Secret — the
runtime-only warning stays). The two runners compose: Actions applies early
in the push, the Vercel build re-runs the same idempotent migration as the
last gate before traffic; whoever has the string does the work, the other
side is a no-op. docs/project-structure.md carries `.github/workflows/`.
Still owed for production itself: the owner pastes the Neon pooled string
into GitHub → Settings → Secrets and variables → Actions → `DATABASE_URL`,
then the next main push (or a re-run) applies 0010–0012 and `/list` heals.
