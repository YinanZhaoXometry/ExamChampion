import { z } from "zod";

/**
 * The single env entry (math-champion convention): zod-validated, lazily
 * evaluated, server-only — never import into a client component. Every
 * variable is registered in AGENTS.md §State truth in the commit that first
 * reads it.
 */
const serverSchema = z.object({
  // Postgres (Neon in production; a local Postgres@17 database for dev
  // until the owner's Neon project exists — grilling decision 2026-11-27,
  // dev deviation recorded in issue 01).
  DATABASE_URL: z.string().min(1),
  // Sign-in (stage-2 PRD FR-12, phase 5): signs the session cookie. Any long
  // random string in dev; its own value in production.
  BETTER_AUTH_SECRET: z.string().min(1),
  // The deployed origin. Unset in dev, where the library takes the origin
  // from each request.
  BETTER_AUTH_URL: z.string().url().optional(),
});

export type Env = z.infer<typeof serverSchema>;

let cached: Env | null = null;

export function env(): Env {
  cached ??= serverSchema.parse(process.env);
  return cached;
}
