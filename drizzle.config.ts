import { defineConfig } from "drizzle-kit";

/**
 * drizzle-kit 入口（AD-3）：schema 以 src/db/schema.ts 聚合為準，
 * 遷移輸出到 src/db/migrations。generate 不需要資料庫連線；
 * migrate 才需要 DATABASE_URL。
 */
export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./src/db/migrations",
  dialect: "postgresql",
});
