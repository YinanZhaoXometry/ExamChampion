import { readFileSync } from "node:fs";

import { defineConfig } from "drizzle-kit";

/**
 * Drizzle Kit 配置（AD-3）：迁移只经 drizzle-kit。
 * schema 入口 = src/db/schema.ts（feature schema 聚合点）。
 * 手动加载 .env.local（drizzle-kit 不保证读取它；零依赖，避免引 dotenv）：
 * generate 不需要数据库；migrate 用 dbCredentials.url（真实值不入库）。
 */
try {
  for (const line of readFileSync(".env.local", "utf8").split("\n")) {
    const m = line.match(/^\s*([\w.-]+)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) {
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
} catch {
  // 没有 .env.local（如 CI）——generate 不受影响
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./src/db/migrations",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
});
