/**
 * The 查字 screen's numbers and messages (phase 13), the one place they are
 * defined — beside the lookup seam, as the List keeps its hint cap.
 */

/**
 * How many characters one lookup takes (phase 13). A coach default of
 * 2026-12-22, open to the owner's veto: past it the screen asks for fewer
 * rather than showing a cut-off list.
 */
export const LOOKUP_MAX_CHARS = 50;

/** What the 查字 screen says: by a lookup's reason, then when one fails or a save does. */
export const LOOKUP_MESSAGES = {
  empty: "請輸入中文字",
  too_many: `一次最多查 ${LOOKUP_MAX_CHARS} 個字`,
  failed: "查詢失敗，請再試一次",
  saveFailed: "設定沒有儲存，請再試一次",
} as const;
