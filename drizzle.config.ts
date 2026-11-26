import { readFileSync } from "node:fs";

import { defineConfig } from "drizzle-kit";

/**
 * Drizzle Kit config (math-champion convention): migrations only through
 * drizzle-kit; schema entry = src/db/schema.ts (the feature-schema
 * aggregation point). .env.local is loaded by hand — drizzle-kit does not
 * guarantee reading it, and generate works without a database.
 */
try {
  for (const line of readFileSync(".env.local", "utf8").split("\n")) {
    const m = line.match(/^\s*([\w.-]+)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) {
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
} catch {
  // No .env.local (e.g. CI) — generate is unaffected.
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./src/db/migrations",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
});
