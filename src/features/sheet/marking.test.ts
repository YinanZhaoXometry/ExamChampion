import { describe, expect, it } from "vitest";

import { applyMarking, markingTargets } from "./marking";

// Seam: the RULE-3 application (slice 01/02, spec Implementation Decisions).
// Tapped items' 生字詞 become not_known, every other session item becomes
// known; idempotent; unknown tapped ids ignored; empty taps → all known.
const items = [
  { id: "a", text: "聰明" },
  { id: "b", text: "友誼" },
  { id: "c", text: "誠實" },
];

describe("applyMarking", () => {
  it("partitions tapped → not_known and the rest → known", () => {
    expect(applyMarking(items, ["b"])).toEqual({
      notKnown: ["b"],
      known: ["a", "c"],
    });
  });

  it("with no taps, everything becomes known", () => {
    expect(applyMarking(items, [])).toEqual({
      notKnown: [],
      known: ["a", "b", "c"],
    });
  });

  it("with everything tapped, nothing becomes known", () => {
    expect(applyMarking(items, ["a", "b", "c"])).toEqual({
      notKnown: ["a", "b", "c"],
      known: [],
    });
  });

  it("is idempotent: the same taps yield the same partition", () => {
    expect(applyMarking(items, ["b"])).toEqual(applyMarking(items, ["b", "b"]));
  });

  it("ignores tapped ids that are not session items", () => {
    expect(applyMarking(items, ["b", "zz"])).toEqual({
      notKnown: ["b"],
      known: ["a", "c"],
    });
  });
});

// Seam: where the state flip lands (fix/marking-after-text-edit). An item
// whose Sheet carries its 生字詞's id flips that row by id, so a text edited
// after printing is still reached (the bug this fixes); an item without an
// id — a Sheet made before the fix, or one whose 生字詞 is gone — falls back
// to the snapshot text within the user's rows, as marking always worked.
describe("markingTargets", () => {
  const sheet = [
    { id: "a", text: "聰明", shengziId: "生1" },
    { id: "b", text: "友誼", shengziId: "生2" },
    { id: "c", text: "誠實", shengziId: null as string | null },
  ];

  it("routes items with a 生字詞 id by id and the rest by text", () => {
    expect(markingTargets(sheet, ["b"])).toEqual({
      notKnownIds: ["生2"],
      knownIds: ["生1"],
      notKnownTexts: [],
      knownTexts: ["誠實"],
    });
  });

  it("reaches a 生字詞 whose text was edited after printing", () => {
    // 誠實 was edited to 誠實孩子 after the Sheet was printed: the snapshot
    // text no longer names it, the id still does.
    const edited = [
      { id: "a", text: "誠實", shengziId: "生3" },
      { id: "b", text: "友誼", shengziId: null as string | null },
    ];
    expect(markingTargets(edited, [])).toEqual({
      notKnownIds: [],
      knownIds: ["生3"],
      notKnownTexts: [],
      knownTexts: ["友誼"],
    });
  });

  it("keeps the RULE-3 partition: tapped → not_known, the rest → known", () => {
    const targets = markingTargets(sheet, ["a", "c"]);
    expect(targets.notKnownIds).toEqual(["生1"]);
    expect(targets.knownIds).toEqual(["生2"]);
    expect(targets.notKnownTexts).toEqual(["誠實"]);
    expect(targets.knownTexts).toEqual([]);
  });

  it("returns empty lists for an empty Sheet", () => {
    expect(markingTargets([], [])).toEqual({
      notKnownIds: [],
      knownIds: [],
      notKnownTexts: [],
      knownTexts: [],
    });
  });
});
