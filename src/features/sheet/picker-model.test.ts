import { describe, expect, it } from "vitest";

import { pickerRowOrder, pickerSections, quickPickedIds, type PickerRow } from "./picker-model";

// Seam: the print picker's rows (phase 8 issue 01's order, phase 12 issue 03's
// 一鍵選字 — the owner, 2026-12-06: 「需要支持一键选择多个生字，比如15个，这个数量
// 可以设置并且记忆在用户的个人设置中」). Pure: the component only renders what
// these say.
const row = (id: string, grade: string): PickerRow => ({ id, text: id, grade });

describe("pickerSections", () => {
  const rows = [row("a1", "p1"), row("c1", "p3"), row("c2", "p3"), row("e1", "p5"), row("a2", "p1")];

  it("pins 我的年級 to the top, the rest in school order, and skips an empty year", () => {
    expect(pickerSections(rows, "p3").map((section) => [section.grade, section.label])).toEqual([
      ["p3", "小三"],
      ["p1", "小一"],
      ["p2", "小二"],
      ["p4", "小四"],
      ["p5", "小五"],
      ["p6", "小六"],
    ]);
    expect(pickerSections(rows, "p3").map((section) => section.rows.map((r) => r.id))).toEqual([
      ["c1", "c2"],
      ["a1", "a2"],
      [],
      [],
      ["e1"],
      [],
    ]);
  });

  it("keeps school order when no 年級 is set", () => {
    expect(pickerSections(rows, null).slice(0, 2).map((section) => section.grade)).toEqual([
      "p1",
      "p2",
    ]);
  });
});

describe("pickerRowOrder", () => {
  it("is the order the picker shows the 未會 words in: 我的年級 first, then the List's", () => {
    const rows = [row("a1", "p1"), row("c2", "p3"), row("a2", "p1"), row("c1", "p3")];
    expect(pickerRowOrder(rows, "p3").map((r) => r.id)).toEqual(["c2", "c1", "a1", "a2"]);
  });
});

describe("quickPickedIds (一鍵選字)", () => {
  const rows = [row("c1", "p3"), row("c2", "p3"), row("a1", "p1"), row("a2", "p1"), row("a3", "p1")];
  const dueRows = [row("d1", "p2"), row("d2", "p3")];

  it("ticks the first `count` 未會 words in the picker's order", () => {
    expect(quickPickedIds({ rows, dueRows, myGrade: "p3", kind: "copy", count: 3 })).toEqual([
      "c1",
      "c2",
      "a1",
    ]);
    expect(quickPickedIds({ rows, dueRows, myGrade: "p1", kind: "copy", count: 3 })).toEqual([
      "a1",
      "a2",
      "a3",
    ]);
  });

  it("on a 默寫 Sheet, the words due for review stay ticked before them", () => {
    expect(quickPickedIds({ rows, dueRows, myGrade: "p3", kind: "recall", count: 2 })).toEqual([
      "d1",
      "d2",
      "c1",
      "c2",
    ]);
  });

  it("takes every 未會 word when there are fewer than `count`", () => {
    expect(quickPickedIds({ rows, dueRows, myGrade: "p3", kind: "copy", count: 15 })).toEqual([
      "c1",
      "c2",
      "a1",
      "a2",
      "a3",
    ]);
    expect(quickPickedIds({ rows: [], dueRows, myGrade: "p3", kind: "recall", count: 15 })).toEqual([
      "d1",
      "d2",
    ]);
    expect(quickPickedIds({ rows: [], dueRows: [], myGrade: null, kind: "copy", count: 15 })).toEqual(
      [],
    );
  });
});
