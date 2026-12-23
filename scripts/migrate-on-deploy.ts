import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

/**
 * Migrations at deploy time (fix/migrate-on-deploy, 2026-12-23; the owner,
 * 2026-12-23: 「这个 migration 难道不是在部署的时候会自动跑吗…在 Vercel 部署
 * 的时候不能跑吗？添加到流水线里面？」 and, the same day: 「如果 Vercel 不能
 * 跑，那我在 GitHub Actions 里面还不能跑吗？」): Vercel has no release
 * phase, so the migration runs where the deployment is made —
 *
 *   - on a Vercel build, through the `vercel-build` script, before the new
 *     code serves a request — the last gate before traffic switches; and
 *   - on GitHub Actions (`.github/workflows/ci.yml`, the `migrate` job, the
 *     `DATABASE_URL` repo secret), early in the push so the database is
 *     ready while the deployment is still building. One of the two is where
 *     the owner chose to keep the Neon string; the other warns or skips.
 *
 * The migrations folder is forward-only and idempotent — drizzle records
 * what applied, and an up-to-date database is a no-op — so running it on
 * every build and every push is safe, and running it twice (Actions early,
 * Vercel last) is harmless. A migration failure fails the job or build,
 * which keeps the old deployment serving: the safe order (migrate first,
 * then switch traffic) is enforced.
 *
 * Vercel Secret env vars are runtime-only: a Secret DATABASE_URL is absent
 * at build time. That is a deploy-stopping misconfiguration (the code and
 * database drift apart — the production outage of 2026-12-22), but failing
 * every build until it is fixed would break the pipeline it is meant to
 * protect, so it warns and skips instead; the warning names the fix.
 */
async function main() {
  const url = process.env.DATABASE_URL;
  if (url === undefined || url.trim() === "") {
    if (process.env.VERCEL_ENV !== undefined) {
      console.warn(
        "[migrate-on-deploy] no DATABASE_URL at build time — the var is a " +
          "Vercel Secret (Secrets are runtime-only). Make it a normal env " +
          "var, or keep the string in GitHub Actions' own secret and let " +
          "the CI `migrate` job apply it. Skipping this build's migration — " +
          "run migrations manually until then.",
      );
    } else {
      console.log(
        "[migrate-on-deploy] no DATABASE_URL in the environment — nothing " +
          "to migrate (local build, or CI without the secret)",
      );
    }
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
