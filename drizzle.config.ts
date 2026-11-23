import { defineConfig } from "drizzle-kit";

/**
 * Drizzle Kit 配置（AD-3）：迁移只经 drizzle-kit。
 * schema 入口 = src/db/schema.ts（feature schema 聚合点）。
 * generate 不需要数据库连接；migrate 需要真实 DATABASE_URL，
 * 届时在此补 dbCredentials（真实值不入库，走本地 .env.local / Vercel env）。
 */
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./src/db/migrations",
});
