import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { env, type Env } from "@/env";

/**
 * 唯一存储接缝（AD-6）：R2 单桶，S3 API。
 * 写：Route Handler 按 session 签发 presigned PUT（对象键 u/<userId>/<uuid>.<ext>）。
 * 读：桶自定义域名（R2_PUBLIC_BASE_URL）——确定后不再更换，URL 直接进 Markdown。
 * 类型/大小白名单在签发处校验；仅服务端使用。
 *
 * The R2 keys are optional in this app (phase 6): it boots without them and
 * 語文 never reads them, so the seam checks them here, where they are used.
 */

type StorageEnv = Required<
  Pick<
    Env,
    "R2_ACCOUNT_ID" | "R2_ACCESS_KEY_ID" | "R2_SECRET_ACCESS_KEY" | "R2_BUCKET" | "R2_PUBLIC_BASE_URL"
  >
>;

function storageEnv(): StorageEnv {
  const {
    R2_ACCOUNT_ID,
    R2_ACCESS_KEY_ID,
    R2_SECRET_ACCESS_KEY,
    R2_BUCKET,
    R2_PUBLIC_BASE_URL,
  } = env();
  if (
    !R2_ACCOUNT_ID ||
    !R2_ACCESS_KEY_ID ||
    !R2_SECRET_ACCESS_KEY ||
    !R2_BUCKET ||
    !R2_PUBLIC_BASE_URL
  ) {
    throw new Error(
      "[storage] R2 is not configured: set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET and R2_PUBLIC_BASE_URL",
    );
  }
  return {
    R2_ACCOUNT_ID,
    R2_ACCESS_KEY_ID,
    R2_SECRET_ACCESS_KEY,
    R2_BUCKET,
    R2_PUBLIC_BASE_URL,
  };
}

const ALLOWED_CONTENT_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/svg+xml",
]);

const MAX_OBJECT_BYTES = 8 * 1024 * 1024; // 8MB

let client: S3Client | null = null;

function s3(): S3Client {
  const e = storageEnv();
  client ??= new S3Client({
    region: "auto",
    endpoint: `https://${e.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: e.R2_ACCESS_KEY_ID,
      secretAccessKey: e.R2_SECRET_ACCESS_KEY,
    },
  });
  return client;
}

export function assertUploadable(contentType: string, sizeBytes: number): void {
  if (!ALLOWED_CONTENT_TYPES.has(contentType)) {
    throw new Error(`[storage] 不允许的类型: ${contentType}`);
  }
  if (sizeBytes > MAX_OBJECT_BYTES) {
    throw new Error("[storage] 超出大小上限");
  }
}

export function objectKey(userId: string, ext: string): string {
  return `u/${userId}/${crypto.randomUUID()}.${ext}`;
}

export async function presignPut(
  key: string,
  contentType: string,
): Promise<string> {
  const e = storageEnv();
  return getSignedUrl(
    s3(),
    new PutObjectCommand({
      Bucket: e.R2_BUCKET,
      Key: key,
      ContentType: contentType,
      // 簽名即上限（phase1 評審 HIGH）：PUT 時超出會被 R2 拒絕，
      // 白名單不只靠調用方自覺（AD-6「直傳繞過服務端配額」防線）。
      ContentLength: MAX_OBJECT_BYTES,
    }),
    { expiresIn: 600 },
  );
}

export function publicUrl(key: string): string {
  return `${storageEnv().R2_PUBLIC_BASE_URL}/${key}`;
}
