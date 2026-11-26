import { z } from "zod";

/**
 * The single env entry (math-champion convention): zod-validated, lazily
 * evaluated, server-only — never import into a client component.
 * Exam Champion stage 1 reads exactly one variable (AGENTS.md §State truth).
 */
const serverSchema = z.object({
  // Postgres (Neon in production; a local Postgres@17 database for dev
  // until the owner's Neon project exists — grilling decision 2026-11-27,
  // dev deviation recorded in issue 01).
  DATABASE_URL: z.string().min(1),
});

export type Env = z.infer<typeof serverSchema>;

let cached: Env | null = null;

export function env(): Env {
  cached ??= serverSchema.parse(process.env);
  return cached;
}
