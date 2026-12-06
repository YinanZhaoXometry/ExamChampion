/**
 * 列印選題純函數（phase 11 epic 1 issue 01；owner 2026-12-05「紙上为主」）：
 * 首頁「列印練習」主角卡與 /math/print 的全選未掌握共用同一個挑法——
 * 可列印 = 可見且未消滅；練過未消滅的排前（卡在哪練哪），同組內先收錄的
 * 排前；封頂 `PRINT_SESSION_MAX_QUESTIONS`（createSession 的硬上限）。
 * 無 db、無 React，node 環境直測（pick.test.ts）。
 */

/** 一份列印練習的題數上限：createSession 的輸入校驗與各選題入口共用。 */
export const PRINT_SESSION_MAX_QUESTIONS = 100;

/**
 * 首頁主角卡預設帶幾題。
 * [ASSUMPTION: coach default of 2026-12-05, the owner named no number — chosen
 * against the 語文 picker's 目標約 20 and the paper's one question per A4 page.]
 */
export const PRINT_LEAD_DEFAULT = 10;

/** pickForPrint 的輸入：book.getBookQuestions 的清單項在結構上滿足它（AD-11）。 */
export type PrintPickItem = {
  questionId: string;
  addedAt: Date;
  /** 紅綠燈窗口（新→舊）；非空 = 練過。 */
  lights: readonly unknown[];
  mastered: boolean;
  available: boolean;
};

function triedFirst(a: PrintPickItem, b: PrintPickItem): number {
  return Number(b.lights.length > 0) - Number(a.lights.length > 0);
}

/**
 * 挑出這一冊要印的題：可見且未消滅，練過的在前，同組先收錄的在前，
 * 至多 `limit` 題。回傳新陣列，不改動輸入。
 */
export function pickForPrint<T extends PrintPickItem>(
  items: readonly T[],
  limit: number = PRINT_SESSION_MAX_QUESTIONS,
): T[] {
  return items
    .filter((item) => item.available && !item.mastered)
    .sort(
      (a, b) =>
        triedFirst(a, b) || a.addedAt.getTime() - b.addedAt.getTime(),
    )
    .slice(0, Math.max(0, limit));
}
