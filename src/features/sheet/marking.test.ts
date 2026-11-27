import { describe, expect, it } from "vitest";

import { applyMarking } from "./marking";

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
