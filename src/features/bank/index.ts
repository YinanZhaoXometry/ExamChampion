// STUB: epic-01 owns the real implementation; merge will take Lane A's version.
//
// 契約按 spec B5：goals feature 只經本 index.ts 導出調用 bank（AD-11），
// 不 import bank 內部。簽名為 Lane B 依 PRD FR-5/9 與 ticket 03 所需最小面：
// - listTags(userId): 全部考點標籤名（goal_topics 校驗與多選 UI 用）
// - listBankQuestions(userId): 題庫題目摘要（ruleCandidates 預篩用）
// Lane A 併入後以 Lane A 的實現為準（簽名若有出入由 owner 在合併時對齊）。

/** 題目摘要（ruleCandidates 預篩所需最小欄位；t03 起使用）。 */
export type BankQuestionSummary = {
  id: string;
  grade: string | null;
  tags: string[];
  stem: string;
};

/** 考點標籤名列表（goal_topics ⊆ tags 校驗用；ticket 02）。 */
export async function listTags(_userId: string): Promise<string[]> {
  void _userId;
  return [];
}

/** 題庫題目摘要（規則預篩候選集來源；ticket 03）。 */
export async function listBankQuestions(
  _userId: string,
): Promise<BankQuestionSummary[]> {
  void _userId;
  return [];
}
