import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

/**
 * Migrations at deploy time (fix/migrate-on-deploy, 2026-12-23; the owner,
 * 2026-12-23: 「这个 migration 难道不是在部署的时候会自动跑吗…在 Vercel 部署
 * 的时候不能跑吗？添加到流水线里面？」): Vercel has no release phase, so the
 * build command is where a deployment's migrations run — before the new code
 * serves a request, whatever the deploy carries. Wired as the `vercel-build`
 * script (Vercel runs it in place of `build`; local builds never see it).
 *
 * The migrations folder is forward-only and idempotent — drizzle records
 * what applied, and an up-to-date database is a no-op — so running it on
 * every build is safe. A build-time failure fails the build, which keeps the
 * old deployment serving: the safe order (migrate first, then switch
 * traffic) is enforced.
 *
 * Vercel Secret env vars are runtime-only: a Secret DATABASE_URL is absent
 * at build time. That is a deploy-stopping misconfiguration (the code and
 * database drift apart — the production outage of 2026-12-22), but failing
 * every build until it is fixed would break the pipeline it is meant to
 * protect, so it warns and skips instead; the warning names the fix.
 */
async function main() {
  const url = process.env.DATABASE_URL;
  if (process.env.VERCEL_ENV === undefined) {
    console.log("[migrate-on-deploy] not a Vercel build — skipped");
    return;
  }
  if (url === undefined || url.trim() === "") {
    console.warn(
      "[migrate-on-deploy] no DATABASE_URL at build time — the var is a " +
        "Vercel Secret (Secrets are runtime-only). Make it a normal env var " +
        "(same value, Secrets off) so deploys migrate; skipping this build's " +
        "migration — run migrations manually until then.",
    );
    return;
  }
  const client = postgres(url, { max: 1, prepare: false });
  try {
    await migrate(drizzle(client), { migrationsFolder: "./src/db/migrations" });
    console.log("[migrate-on-deploy] migrations applied (or already up to date)");
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(
    "[migrate-on-deploy] migration failed — the build fails and the old " +
      "deployment keeps serving:",
    error instanceof Error ? error.message.split("\n").slice(0, 4).join(" | ") : error,
  );
  process.exit(1);
});
