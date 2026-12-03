import { describe, expect, it } from "vitest";

import { vocabGradeFor } from "./my-grade";

// Seam: 我的年級 (phase 8 issue 01) — user_settings.grade (P1–S6, FR-6) to the
// 生字詞 codes (p1–p6). Primary maps, secondary and unset do not.
describe("vocabGradeFor", () => {
  it("maps a primary settings grade to the 生字詞 code", () => {
    expect(vocabGradeFor("P1")).toBe("p1");
    expect(vocabGradeFor("P3")).toBe("p3");
    expect(vocabGradeFor("P6")).toBe("p6");
  });

  it("tolerates the lowercase form it maps to", () => {
    expect(vocabGradeFor("p3")).toBe("p3");
  });

  it("names no 生字詞 grade for secondary, unset and unknown values", () => {
    expect(vocabGradeFor("S1")).toBeNull();
    expect(vocabGradeFor("S6")).toBeNull();
    expect(vocabGradeFor(null)).toBeNull();
    expect(vocabGradeFor(undefined)).toBeNull();
    expect(vocabGradeFor("P0")).toBeNull();
    expect(vocabGradeFor("小三")).toBeNull();
  });
});
