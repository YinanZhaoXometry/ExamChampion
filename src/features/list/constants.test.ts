import { describe, expect, it } from "vitest";

import {
  DISPLAY_STATES,
  GRADES,
  GRADE_CODES,
  STATES,
  displayStateLabel,
  gradeLabel,
  stateLabel,
} from "./constants";

// Trivial runner test for the scaffold slice (issue 01); the real seam tests
// arrive with the parse/dedupe logic in slices 02–03.
describe("list constants", () => {
  it("defines exactly the six primary grades in school order", () => {
    expect(GRADES.map((g) => g.label)).toEqual(["小一", "小二", "小三", "小四", "小五", "小六"]);
    expect(GRADE_CODES).toHaveLength(6);
  });

  it("has unique codes and matching labels", () => {
    const codes = GRADES.map((g) => g.code);
    expect(new Set(codes).size).toBe(6);
    for (const code of codes) {
      expect(gradeLabel(code)).not.toBe(code);
    }
  });

  it("names both states in the owner's marking words", () => {
    expect(STATES.map((s) => s.label)).toEqual(["未會", "已會"]);
    expect(stateLabel("known")).toBe("已會");
    expect(stateLabel("not_known")).toBe("未會");
  });

  // Phase 11: what the List and the picker call a word — the RULE-3 pair
  // and the two states the review derives from 已會.
  it("names what a word shows as, the two review states included", () => {
    expect(DISPLAY_STATES.map((s) => s.label)).toEqual(["未會", "待複習", "已會", "穩固"]);
    expect(displayStateLabel("due")).toBe("待複習");
    expect(displayStateLabel("settled")).toBe("穩固");
    expect(displayStateLabel("not_known")).toBe(stateLabel("not_known"));
    expect(displayStateLabel("known")).toBe(stateLabel("known"));
  });
});
