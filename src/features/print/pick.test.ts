import { describe, expect, it } from "vitest";

import {
  PRINT_LEAD_DEFAULT,
  PRINT_SESSION_MAX_QUESTIONS,
  pickForPrint,
  type PrintPickItem,
} from "./pick";

/**
 * 列印選題純函數單測（phase 11 epic 1 issue 01）：首頁「生成列印練習」與
 * /math/print 的全選未掌握共用——可列印 = 可見且未消滅；練過未消滅的排前
 * （卡在哪練哪），同組內先收錄的排前；封頂 100（createSession 的上限）。
 */

function item(
  questionId: string,
  overrides: Partial<PrintPickItem> = {},
): PrintPickItem {
  return {
    questionId,
    addedAt: new Date("2026-12-01T00:00:00Z"),
    lights: [],
    mastered: false,
    available: true,
    ...overrides,
  };
}

describe("pickForPrint（首頁列印練習選題）", () => {
  it("已消滅與不可用的題不入列", () => {
    const picked = pickForPrint([
      item("a"),
      item("b", { mastered: true }),
      item("c", { available: false }),
      item("d", { available: false, mastered: true }),
    ]);
    expect(picked.map((i) => i.questionId)).toEqual(["a"]);
  });

  it("練過未消滅的排在沒練過的前面（卡在哪練哪）", () => {
    const picked = pickForPrint([
      item("never-1", { addedAt: new Date("2026-11-01T00:00:00Z") }),
      item("tried", {
        addedAt: new Date("2026-12-05T00:00:00Z"),
        lights: ["R", "G"],
      }),
      item("never-2", { addedAt: new Date("2026-11-20T00:00:00Z") }),
    ]);
    expect(picked.map((i) => i.questionId)).toEqual(["tried", "never-1", "never-2"]);
  });

  it("同組內先收錄的排前——getBookQuestions 給的是新→舊", () => {
    const picked = pickForPrint([
      item("newest", { addedAt: new Date("2026-12-05T00:00:00Z") }),
      item("oldest", { addedAt: new Date("2026-10-01T00:00:00Z") }),
      item("middle", { addedAt: new Date("2026-11-01T00:00:00Z") }),
    ]);
    expect(picked.map((i) => i.questionId)).toEqual(["oldest", "middle", "newest"]);
  });

  it("練過的組內同樣先收錄的排前", () => {
    const tried = (questionId: string, day: string) =>
      item(questionId, { addedAt: new Date(day), lights: ["R"] });
    const picked = pickForPrint([
      tried("tried-new", "2026-12-05T00:00:00Z"),
      tried("tried-old", "2026-11-01T00:00:00Z"),
    ]);
    expect(picked.map((i) => i.questionId)).toEqual(["tried-old", "tried-new"]);
  });

  it("超過上限只取前 100 題（createSession 的硬上限）", () => {
    const many = Array.from({ length: 150 }, (_, i) =>
      item(`q${i}`, { addedAt: new Date(Date.UTC(2026, 0, 1 + i)) }),
    );
    const picked = pickForPrint(many);
    expect(picked).toHaveLength(PRINT_SESSION_MAX_QUESTIONS);
    expect(PRINT_SESSION_MAX_QUESTIONS).toBe(100);
    expect(picked[0].questionId).toBe("q0");
    expect(picked[99].questionId).toBe("q99");
  });

  it("首頁預設帶 10 題：PRINT_LEAD_DEFAULT 作為上限", () => {
    expect(PRINT_LEAD_DEFAULT).toBe(10);
    const many = Array.from({ length: 30 }, (_, i) => item(`q${i}`));
    expect(pickForPrint(many, PRINT_LEAD_DEFAULT)).toHaveLength(10);
  });

  it("上限 0 或負數 → 空", () => {
    expect(pickForPrint([item("a")], 0)).toEqual([]);
    expect(pickForPrint([item("a")], -3)).toEqual([]);
  });

  it("不改動傳入的陣列", () => {
    const input = [
      item("newest", { addedAt: new Date("2026-12-05T00:00:00Z") }),
      item("oldest", { addedAt: new Date("2026-10-01T00:00:00Z") }),
    ];
    const copy = [...input];
    pickForPrint(input);
    expect(input).toEqual(copy);
  });
});
