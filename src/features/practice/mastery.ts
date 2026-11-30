/**
 * 掌握狀態機純函數核（AD-8 / spec B4）：全倉唯一 streak/mastered 判定邏輯。
 * 純函數、無 IO——增量（recordAttempt 事務內）與全量（recomputeMastery）
 * 走同一份規則，兩者對同一 attempts 序列 + 同一閾值必然得出相同狀態
 * （mastery.test.ts 鎖住該不變式）。
 *
 * 規則（spec B4 / FR-14）：連 threshold 次『G』→ mastered；任一『R』→
 * streak 歸零並解除 mastered（紅燈語義：新錯題回到輪換池）。
 */

/** 單次自報結果：'G'=對（綠燈）/ 'R'=錯（紅燈）。 */
export type MasteryResult = "G" | "R";

/** 物化於 question_mastery 行的純狀態投影（不含 userId/questionId）。 */
export type MasteryState = {
  streak: number;
  mastered: boolean;
  masteredAt: Date | null;
  updatedAt: Date;
};

/** 重算所需的 attempt 最小投影（append-only 軌跡行）。 */
export type AttemptLike = {
  questionId: string;
  result: MasteryResult;
  createdAt: Date;
};

/**
 * 單步推進：把一次作答套在前一狀態上。
 * - prev 為 null（首筆 attempt）視為 streak 0。
 * - 『R』→ { streak: 0, mastered: false, masteredAt: null }（spec B7 錯誤重置）。
 * - 『G』→ streak+1；達到 threshold 首次轉 mastered，masteredAt 記錄首次消滅時刻；
 *   已 mastered 的後續『G』保持 mastered 並保留原 masteredAt。
 * 閾值語義：threshold 為 settings clamp 後的 1..10（spec B3）；threshold=1
 * 即一次答對即消滅。updatedAt 恆為本次時刻。
 */
export function computeNextMastery(
  prev: MasteryState | null,
  result: MasteryResult,
  threshold: number,
  now: Date = new Date(),
): MasteryState {
  if (result === "R") {
    return { streak: 0, mastered: false, masteredAt: null, updatedAt: now };
  }

  const streak = (prev?.streak ?? 0) + 1;
  const reached = streak >= threshold;
  const wasMastered = prev?.mastered ?? false;
  const mastered = wasMastered || reached;
  const masteredAt =
    wasMastered
      ? (prev?.masteredAt ?? now) // 防禦：物化行曾丟失 masteredAt 時補當下
      : reached
        ? now
        : null;

  return { streak, mastered, masteredAt, updatedAt: now };
}

/**
 * 全量重建（spec B4 / AD-8）：對單用戶的全部 attempts（不可變軌跡）按時間
 * 升序重放狀態機，得出每道母題的掌握狀態。閾值變更後以新閾值重放即可
 * 全量刷新 question_mastery——這是「改閾值舊數據永不過期」的根據。
 * attempts 順序不假設有序：函數內部先按 createdAt 升序穩定排序。
 */
export function recomputeMasteryFromAttempts(
  userId: string,
  attempts: AttemptLike[],
  threshold: number,
): Map<string, MasteryState> {
  void userId; // 簽名攜帶 userId 以保持 AD-11 口徑（純函數內無按用戶過濾需求）
  const ordered = [...attempts].sort(
    (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
  );

  const states = new Map<string, MasteryState>();
  for (const attempt of ordered) {
    const prev = states.get(attempt.questionId) ?? null;
    states.set(
      attempt.questionId,
      computeNextMastery(prev, attempt.result, threshold, attempt.createdAt),
    );
  }
  return states;
}
