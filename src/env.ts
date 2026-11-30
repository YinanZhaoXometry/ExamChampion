import { z } from "zod";

/**
 * The single env entry (math-champion convention): zod-validated, lazily
 * evaluated, server-only — never import into a client component. Every
 * variable is registered in AGENTS.md §State truth in the commit that first
 * reads it.
 *
 * The keys the 數學 features brought in (phase 6) are optional, so the app
 * still boots without them and 語文 asks for none of them. A feature that
 * needs one checks it where it is used: R2_* in `src/lib/storage`, AI_* in
 * `src/lib/ai`; Google sign-in is offered only when both of its keys are set.
 */
/**
 * An optional key. Absent reads as unset — and so does present but blank (a
 * `KEY=` line in an env file, a variable set to nothing on Vercel), so one
 * empty value cannot take the whole app down, 語文 included.
 */
const key = z.preprocess(
  (value) =>
    typeof value === "string" && value.trim() === "" ? undefined : value,
  z.string().min(1).optional(),
);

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
  // Google sign-in (the owner, 2026-11-30): the OAuth client, from Google
  // Cloud Console. Both set, or the button is not shown.
  GOOGLE_CLIENT_ID: key,
  GOOGLE_CLIENT_SECRET: key,
  // Storage (Cloudflare R2, S3 API): the images the 數學 agent reads.
  // R2_PUBLIC_BASE_URL is the bucket's own domain, fixed once chosen: the
  // URLs are kept inside the questions' Markdown.
  R2_ACCOUNT_ID: key,
  R2_ACCESS_KEY_ID: key,
  R2_SECRET_ACCESS_KEY: key,
  R2_BUCKET: key,
  R2_PUBLIC_BASE_URL: z.string().url().optional(),
  // AI (BigModel GLM, OpenAI-compatible). A model change is an env change.
  AI_API_KEY: key,
  AI_BASE_URL: z.string().url().default("https://open.bigmodel.cn/api/paas/v4"),
  AI_VISION_MODEL: z.string().default("glm-4.6v-flash"),
  AI_TEXT_MODEL: z.string().default("glm-4.7-flash"),
});

export type Env = z.infer<typeof serverSchema>;

let cached: Env | null = null;

export function env(): Env {
  cached ??= serverSchema.parse(process.env);
  return cached;
}
