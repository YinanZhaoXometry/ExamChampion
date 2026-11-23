import { z } from "zod";

/**
 * 唯一环境变量入口（AD-2）：zod 校验，惰性求值。
 * 服务端专用 —— 不 import 进客户端组件。
 * 占位值可让 dev 启动；真实值记录在 .env.example（Vercel env 注入真实值）。
 */
const serverSchema = z.object({
  // 数据库（AD-3 Neon Postgres）
  DATABASE_URL: z.string().min(1),

  // 鉴权（AD-4 Better Auth + Google）
  BETTER_AUTH_SECRET: z.string().min(1),
  GOOGLE_CLIENT_ID: z.string().min(1),
  GOOGLE_CLIENT_SECRET: z.string().min(1),

  // 存储（AD-6 R2）
  R2_ACCOUNT_ID: z.string().min(1),
  R2_ACCESS_KEY_ID: z.string().min(1),
  R2_SECRET_ACCESS_KEY: z.string().min(1),
  R2_BUCKET: z.string().min(1),
  R2_PUBLIC_BASE_URL: z.string().url(), // 桶自定义域名，确定后不再更换

  // AI（AD-5 BigModel GLM，OpenAI-compatible）
  AI_API_KEY: z.string().min(1),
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
