import { describe, expect, it } from "vitest";

import { groupByGrade } from "./view";

// Seam: the list domain's view logic (spec, Testing Decisions). Sections are
// the six grades in school order by default — even when empty; counts follow
// the rows handed in (the page passes filtered rows). Phase 10: handing in
// just 我的年級 yields that grade's one section.
const row = (id: string, text: string, grade: string, state: string) => ({
  id,
  text,
  grade,
  state,
});

describe("groupByGrade", () => {
  it("returns all six sections in school order by default, including empty ones", () => {
    const sections = groupByGrade([row("1", "聰明", "p3", "not_known")]);
    expect(sections.map((s) => s.grade)).toEqual([
      "p1", "p2", "p3", "p4", "p5", "p6",
    ]);
    expect(sections.map((s) => s.label)).toEqual([
      "小一", "小二", "小三", "小四", "小五", "小六",
    ]);
    expect(sections.find((s) => s.grade === "p1")?.rows).toEqual([]);
  });

  it("returns only the handed-in grades — the List's 我的年級 case", () => {
    const sections = groupByGrade(
      [row("1", "聰明", "p3", "not_known"), row("2", "誠實", "p5", "known")],
      [{ code: "p3", label: "小三" }],
    );
    expect(sections).toHaveLength(1);
    expect(sections[0]).toMatchObject({ grade: "p3", label: "小三", count: 1 });
    expect(sections[0].rows.map((r) => r.text)).toEqual(["聰明"]);
  });

  it("places rows in their grade section with a count to match", () => {
    const sections = groupByGrade([
      row("1", "聰明", "p3", "not_known"),
      row("2", "友誼", "p3", "known"),
      row("3", "誠實", "p5", "not_known"),
    ]);
    const p3 = sections.find((s) => s.grade === "p3");
    const p5 = sections.find((s) => s.grade === "p5");
    expect(p3?.rows.map((r) => r.text)).toEqual(["聰明", "友誼"]);
    expect(p3?.count).toBe(2);
    expect(p5?.rows.map((r) => r.text)).toEqual(["誠實"]);
  });

  it("has zero counts everywhere for an empty List", () => {
    const sections = groupByGrade([]);
    expect(sections.every((s) => s.count === 0 && s.rows.length === 0)).toBe(true);
  });
});
