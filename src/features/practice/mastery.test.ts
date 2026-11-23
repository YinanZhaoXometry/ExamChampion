import { describe, expect, it } from "vitest";

import {
  computeNextMastery,
  recomputeMasteryFromAttempts,
  type AttemptLike,
  type MasteryState,
} from "./mastery";

/**
 * 掌握狀態機單測（spec B7）：連 threshold 次消滅、錯誤重置、閾值 1/10 邊界、
 * recompute 與增量一致、閾值變更重算。
 */

const T0 = new Date("2026-01-01T00:00:00Z");
const tick = (n: number) => new Date(T0.getTime() + n * 60_000);

function applySeq(
  results: ("G" | "R")[],
  threshold: number,
): MasteryState {
  let state: MasteryState | null = null;
  results.forEach((r, i) => {
    state = computeNextMastery(state, r, threshold, tick(i));
  });
  if (!state) throw new Error("至少需要一次作答");
  return state;
}

describe("computeNextMastery", () => {
  it("連 threshold（3）次正確 → 消滅，masteredAt 記首次消滅時刻", () => {
    const s = applySeq(["G", "G", "G"], 3);
    expect(s.streak).toBe(3);
    expect(s.mastered).toBe(true);
    expect(s.masteredAt).toEqual(tick(2));
  });

  it("消滅後繼續答對：保持 mastered，masteredAt 不被覆寫", () => {
    const s = applySeq(["G", "G", "G", "G"], 3);
    expect(s.mastered).toBe(true);
    expect(s.streak).toBe(4);
    expect(s.masteredAt).toEqual(tick(2)); // 仍是第 3 題的時刻
  });

  it("任一錯誤 → streak 歸零、解除消滅、masteredAt 清空（spec B7 錯誤重置）", () => {
    const s = applySeq(["G", "G", "R"], 3);
    expect(s.streak).toBe(0);
    expect(s.mastered).toBe(false);
    expect(s.masteredAt).toBeNull();
  });

  it("消滅後答錯 → 解除消滅（紅燈語義，回到輪換池）", () => {
    const s = applySeq(["G", "G", "G", "R"], 3);
    expect(s.mastered).toBe(false);
    expect(s.masteredAt).toBeNull();
  });

  it("錯誤重置後重新連擊 → 再次消滅（新的 masteredAt）", () => {
    const s = applySeq(["G", "G", "R", "G", "G", "G"], 3);
    expect(s.mastered).toBe(true);
    expect(s.masteredAt).toEqual(tick(5));
  });

  it("閾值下界 1：一次答對即消滅", () => {
    const s = applySeq(["G"], 1);
    expect(s.streak).toBe(1);
    expect(s.mastered).toBe(true);
    expect(s.masteredAt).toEqual(tick(0));
  });

  it("閾值上界 10：第 9 次未消滅，第 10 次消滅", () => {
    const nine = applySeq(["G", "G", "G", "G", "G", "G", "G", "G", "G"], 10);
    expect(nine.streak).toBe(9);
    expect(nine.mastered).toBe(false);

    const ten = applySeq(new Array(10).fill("G") as ("G" | "R")[], 10);
    expect(ten.mastered).toBe(true);
    expect(ten.masteredAt).toEqual(tick(9));
  });

  it("首筆 attempt 無前狀態（prev=null）從 streak 0 起算", () => {
    const s = computeNextMastery(null, "G", 3, tick(0));
    expect(s).toEqual({
      streak: 1,
      mastered: false,
      masteredAt: null,
      updatedAt: tick(0),
    });
  });
});

describe("recomputeMasteryFromAttempts", () => {
  const attempt = (questionId: string, result: "G" | "R", n: number): AttemptLike => ({
    questionId,
    result,
    createdAt: tick(n),
  });

  it("與增量推進對同一序列完全一致（AD-8 不變式）", () => {
    const seq: ("G" | "R")[] = ["G", "G", "R", "G", "G", "G", "R", "G", "G", "G", "G"];
    const incremental = applySeq(seq, 3);

    const rebuilt = recomputeMasteryFromAttempts(
      "u1",
      seq.map((r, i) => attempt("q1", r, i)),
      3,
    );
    const state = rebuilt.get("q1");
    expect(state).toBeDefined();
    expect(state!.streak).toBe(incremental.streak);
    expect(state!.mastered).toBe(incremental.mastered);
    expect(state!.masteredAt).toEqual(incremental.masteredAt);
    expect(state!.updatedAt).toEqual(incremental.updatedAt);
  });

  it("輸入亂序也能重算出與升序一致的結果", () => {
    const attemptsAsc = [
      attempt("q1", "G", 0),
      attempt("q1", "G", 1),
      attempt("q1", "G", 2),
    ];
    const shuffled = [attemptsAsc[2], attemptsAsc[0], attemptsAsc[1]];
    const a = recomputeMasteryFromAttempts("u1", attemptsAsc, 3).get("q1");
    const b = recomputeMasteryFromAttempts("u1", shuffled, 3).get("q1");
    expect(b).toEqual(a);
    expect(a?.mastered).toBe(true);
  });

  it("多題各自獨立累計，互不串擾", () => {
    const states = recomputeMasteryFromAttempts(
      "u1",
      [
        attempt("q1", "G", 0),
        attempt("q2", "R", 1),
        attempt("q1", "G", 2),
        attempt("q2", "G", 3),
        attempt("q1", "G", 4),
      ],
      3,
    );
    expect(states.get("q1")?.mastered).toBe(true);
    expect(states.get("q1")?.streak).toBe(3);
    expect(states.get("q2")?.streak).toBe(1); // R 重置後 1 次 G
    expect(states.get("q2")?.mastered).toBe(false);
  });

  it("閾值變更 → 以新閾值重放得出不同結果（AD-8 改閾值重算根據）", () => {
    const attempts = [
      attempt("q1", "G", 0),
      attempt("q1", "G", 1),
      attempt("q1", "G", 2),
    ];
    expect(recomputeMasteryFromAttempts("u1", attempts, 3).get("q1")?.mastered).toBe(true);
    expect(recomputeMasteryFromAttempts("u1", attempts, 5).get("q1")?.mastered).toBe(false);
    expect(recomputeMasteryFromAttempts("u1", attempts, 1).get("q1")?.mastered).toBe(true);
  });

  it("空軌跡 → 空 Map", () => {
    expect(recomputeMasteryFromAttempts("u1", [], 3).size).toBe(0);
  });
});
