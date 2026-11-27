import { describe, expect, it } from "vitest";

import { isFullyHidden, isNotAReading, needsHint, printedHint } from "./hint";

// Seam: the printed form of a hint (phase 4, spec Implementation Decisions;
// RULE-4 by construction). A recall Sheet asks the child to write each 生字詞
// on it, so a hint prints with every character those 生字詞 contain as □.
describe("printedHint", () => {
  it("blanks the character the hint's own 生字詞 asks for", () => {
    expect(printedHint("學校", ["學"])).toBe("□校");
  });

  it("blanks a character another 生字詞 on the Sheet asks for", () => {
    expect(printedHint("朋友", ["友"])).toBe("朋□");
    expect(printedHint("上學", ["學", "友誼"])).toBe("上□");
  });

  it("blanks every occurrence and leaves the other characters alone", () => {
    expect(printedHint("學學人", ["學"])).toBe("□□人");
    expect(printedHint("愉快", ["學"])).toBe("愉快");
  });

  it("keeps spaces and punctuation", () => {
    expect(printedHint("上 學，開心。", ["學"])).toBe("上 □，開心。");
  });

  it("walks by character, not UTF-16 unit", () => {
    // 𠮷 (U+20BB7) is two UTF-16 code units and one character.
    expect(printedHint("𠮷祥", ["𠮷"])).toBe("□祥");
    expect(printedHint("𠮷祥", ["祥"])).toBe("𠮷□");
  });

  it("leaves an empty hint empty and a hint with nothing to hide as typed", () => {
    expect(printedHint("", ["學"])).toBe("");
    expect(printedHint("學校", [])).toBe("學校");
    expect(printedHint("學校", [""])).toBe("學校");
  });

  it("hides a compatibility look-alike of an asked character", () => {
    // U+F9E7 is the compatibility form of 裏 (U+88CF): the same character to
    // a reader, so it must not slip past the hiding (review finding).
    expect(printedHint("\uF9E7", ["裏"])).toBe("□");
    expect(printedHint("\uF9E7", ["學"])).toBe("\uF9E7");
  });
});

// Seam: the two flags of a 默寫 block (phase 4 issue 04, FR-11; RULE-4).
describe("needsHint", () => {
  it("flags a single character that has no hint", () => {
    expect(needsHint("學", "")).toBe(true);
    expect(needsHint("學", "   ")).toBe(true);
  });

  it("never flags a word, with or without a hint", () => {
    expect(needsHint("朋友", "")).toBe(false);
    expect(needsHint("朋友", "好友")).toBe(false);
  });

  it("does not flag a single character that has a hint", () => {
    expect(needsHint("學", "學校")).toBe(false);
  });

  it("counts a character outside the Basic Multilingual Plane as one", () => {
    expect(needsHint("𠮷", "")).toBe(true);
    expect(needsHint("𠮷家", "")).toBe(false);
  });
});

describe("isFullyHidden", () => {
  it("is true when nothing but blanks and whitespace remain of a hint", () => {
    expect(isFullyHidden("□□")).toBe(true);
    expect(isFullyHidden("□ □")).toBe(true);
  });

  it("is false while any visible character remains", () => {
    expect(isFullyHidden("□校")).toBe(false);
    expect(isFullyHidden("朋□")).toBe(false);
    expect(isFullyHidden("□。")).toBe(false);
  });

  it("is false for no hint at all: nothing was hidden", () => {
    expect(isFullyHidden("")).toBe(false);
    expect(isFullyHidden("  ")).toBe(false);
  });
});

// Seam: the 未有拼音 flag (RULE-4). pinyin-pro has no reading for some
// characters and passes them through; once those are hidden, the pinyin line
// shows nothing or a blank, and the prompt needs a hint.
describe("isNotAReading", () => {
  it("is true for nothing and for a blank where a reading should be", () => {
    expect(isNotAReading("")).toBe(true);
    expect(isNotAReading("  ")).toBe(true);
    expect(isNotAReading("□")).toBe(true);
    expect(isNotAReading("xué □")).toBe(true);
  });

  it("is false for a reading", () => {
    expect(isNotAReading("xué")).toBe(false);
    expect(isNotAReading("cōng míng")).toBe(false);
  });
});
