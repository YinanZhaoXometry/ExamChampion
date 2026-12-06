import { describe, expect, it } from "vitest";

import {
  addDays,
  reviewAfterMarkedKnown,
  reviewAfterNotKnown,
} from "@/features/list/review";

import { markingTargets, nextReviewState } from "./marking";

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

  it("routes every item exactly once, so the buckets count the Sheet", () => {
    // The completion message reads these lengths; a dropped or doubled item
    // would make it lie (review finding).
    const items = [
      { id: "a", text: "聰明", shengziId: "生1" },
      { id: "b", text: "友誼", shengziId: null as string | null },
      { id: "c", text: "誠實", shengziId: "生2" },
    ];
    for (const tapped of [[], ["a"], ["a", "b", "c"], ["zz"]]) {
      const targets = markingTargets(items, tapped);
      const total =
        targets.notKnownIds.length +
        targets.knownIds.length +
        targets.notKnownTexts.length +
        targets.knownTexts.length;
      expect(total).toBe(items.length);
    }
  });

  it("ignores tapped ids that are not session items", () => {
    const sheet = [
      { id: "a", text: "聰明", shengziId: "生1" },
      { id: "b", text: "友誼", shengziId: null as string | null },
    ];
    expect(markingTargets(sheet, ["b", "zz"])).toEqual({
      notKnownIds: [],
      knownIds: ["生1"],
      notKnownTexts: ["友誼"],
      knownTexts: [],
    });
  });
});

// Seam: what each word becomes under marking (phase 11). A tapped word — the
// child got it wrong — is 未會 with its schedule cleared, whatever it was.
// An untapped 未會 word is marked 已會, its first review in three days. An
// untapped 已會 word (it came on a 默寫 Sheet for review) passes one review.
describe("nextReviewState", () => {
  const NOW = new Date("2026-12-06T09:00:00Z");
  const BECAME = new Date("2026-12-01T09:00:00Z");

  it("a tapped 未會 word stays 未會, nothing scheduled", () => {
    expect(nextReviewState(reviewAfterNotKnown(), true, NOW)).toEqual(
      reviewAfterNotKnown(),
    );
  });

  it("a tapped 已會 word goes back to 未會, its schedule cleared", () => {
    const known = { ...reviewAfterMarkedKnown(BECAME), reviewLevel: 2 };
    expect(nextReviewState(known, true, NOW)).toEqual(reviewAfterNotKnown());
  });

  it("an untapped 未會 word becomes 已會, its first review in three days", () => {
    expect(nextReviewState(reviewAfterNotKnown(), false, NOW)).toEqual(
      reviewAfterMarkedKnown(NOW),
    );
  });

  it("an untapped 已會 word passes one review: the next comes seven days later", () => {
    expect(nextReviewState(reviewAfterMarkedKnown(BECAME), false, NOW)).toEqual({
      state: "known",
      knownAt: BECAME,
      reviewLevel: 1,
      nextReviewAt: addDays(NOW, 7),
    });
  });
});
