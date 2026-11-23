/**
 * 客戶端上傳助手（epic-06 spec B2 / AD-6）：兩步直傳 R2——
 * ① POST /api/uploads/presign 簽發（服務端校驗會話與類型/大小白名單）；
 * ② 瀏覽器 PUT 文件到 presigned URL（帶原 contentType）。
 * 只在客戶端組件中使用；返回對象鍵與公開讀 URL，消息本身只落 key
 * （imageKeys text[]），展示時經服務端 publicUrl 還原（AD-6 唯一讀口）。
 * 壓縮與分片進度 v1 不做（票 01：壓縮可略、PUT 進度簡化）。
 */

export type PresignResponse = {
  key: string;
  publicUrl: string;
  putUrl: string;
};

export type UploadImageResult =
  | { ok: true; key: string; publicUrl: string }
  | { ok: false; error: string };

export async function uploadImage(file: File): Promise<UploadImageResult> {
  // ① 簽發（會話/白名單由服務端裁定，客戶端不可繞過）。
  let presign: PresignResponse;
  try {
    const res = await fetch("/api/uploads/presign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contentType: file.type, sizeBytes: file.size }),
    });
    const body: unknown = await res.json();
    if (!res.ok) {
      const message =
        typeof body === "object" &&
        body !== null &&
        "error" in body &&
        typeof (body as { error: unknown }).error === "string"
          ? (body as { error: string }).error
          : "上傳簽發失敗，請重試";
      return { ok: false, error: message };
    }
    presign = body as PresignResponse;
    if (!presign.putUrl || !presign.key) {
      return { ok: false, error: "上傳簽發失敗，請重試" };
    }
  } catch {
    return { ok: false, error: "網路異常，上傳失敗" };
  }

  // ② 直傳 R2（presigned PUT 限期 600s；失敗不落任何消息）。
  try {
    const put = await fetch(presign.putUrl, {
      method: "PUT",
      headers: { "Content-Type": file.type },
      body: file,
    });
    if (!put.ok) {
      return { ok: false, error: "圖片上傳失敗，請重試" };
    }
  } catch {
    return { ok: false, error: "網路異常，上傳失敗" };
  }

  return { ok: true, key: presign.key, publicUrl: presign.publicUrl };
}
