import { describe, expect, it } from "vitest";

import { printedHint } from "./hint";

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
});
