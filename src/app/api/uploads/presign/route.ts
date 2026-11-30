import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";

import { auth } from "@/features/auth";
import { assertUploadable, objectKey, presignPut, publicUrl } from "@/lib/storage";

/**
 * R2 presigned PUT 簽發（epic-06 spec B2 / AD-6 / AD-1 例外白名單之二）：
 * POST {contentType, sizeBytes} → session 校驗 → 類型/大小白名單
 * （storage.assertUploadable，簽發處即校驗）→ 對象鍵 u/<userId>/<uuid>.<ext>
 * → 返回 { key, publicUrl, putUrl }。讀 URL 從第一天起綁桶自定義域名
 * （R2_PUBLIC_BASE_URL，AD-6：域名確定後不再更換）。僅此一條上傳簽發路徑，
 * 不得出現第二條直傳通道。
 */

const presignInputSchema = z.object({
  contentType: z.string().min(1),
  sizeBytes: z.number().int().positive(),
});

/** contentType → 對象鍵擴展名（白名單與 storage.assertUploadable 對齊）。 */
const EXT_BY_CONTENT_TYPE: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
};

export async function POST(request: Request) {
  // AD-4：Route Handler 自查會話（proxy 只做 cookie 存在性檢查，不是權限邊界）。
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "請先登入" }, { status: 401 });
  }
  const userId = session.user.id;

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "請求格式不正確" }, { status: 400 });
  }
  const parsed = presignInputSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: "上傳參數不正確" }, { status: 400 });
  }
  const { contentType, sizeBytes } = parsed.data;

  const ext = EXT_BY_CONTENT_TYPE[contentType];
  if (!ext) {
    return NextResponse.json(
      { error: "只支持 PNG / JPG / WebP / GIF / SVG 圖片" },
      { status: 415 },
    );
  }
  try {
    // 類型/大小白名單在簽發處校驗（AD-6；超限 4xx，票 01 驗收項）。
    assertUploadable(contentType, sizeBytes);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message.replace(/^\[storage\] /, "")
            : "文件不符合上傳要求",
      },
      { status: 400 },
    );
  }

  const key = objectKey(userId, ext);
  try {
    const putUrl = await presignPut(key, contentType);
    return NextResponse.json({ key, publicUrl: publicUrl(key), putUrl });
  } catch (error) {
    console.error("[storage] presign failed:", error);
    return NextResponse.json({ error: "上傳簽發失敗，請重試" }, { status: 500 });
  }
}
