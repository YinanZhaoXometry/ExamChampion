import { describe, expect, it } from "vitest";

import { KINDS, PROMPT_FLAG_SHORT, isSheetKind, kindLabel } from "./constants";

// Seam: the kind of Sheet (phase 4 issue 02; glossary: kind). Two kinds, each
// with one label; a value outside the two is refused before anything is
// created.
describe("kind", () => {
  it("has exactly the two kinds, each with its label", () => {
    expect(KINDS.map((kind) => [kind.code, kind.label])).toEqual([
      ["copy", "抄寫"],
      ["recall", "默寫"],
    ]);
  });

  it("accepts the two kinds and nothing else", () => {
    expect(isSheetKind("copy")).toBe(true);
    expect(isSheetKind("recall")).toBe(true);
    expect(isSheetKind("默寫")).toBe(false);
    expect(isSheetKind("Copy")).toBe(false);
    expect(isSheetKind("")).toBe(false);
    expect(isSheetKind(undefined)).toBe(false);
  });

  it("names each kind", () => {
    expect(kindLabel("copy")).toBe("抄寫");
    expect(kindLabel("recall")).toBe("默寫");
  });
});

// Seam: a prompt flag's two readings (phase 12 issue 01). A 默寫 block is as
// wide as its characters now — 14mm for one — so the badge reads a few
// characters and keeps its sentence as its title.
describe("prompt flags", () => {
  it("read short on the Sheet, four characters at most, each flag one", () => {
    expect(PROMPT_FLAG_SHORT).toEqual({
      noReading: "未有拼音",
      noHint: "未有提示",
      allHidden: "提示全遮",
    });
    for (const short of Object.values(PROMPT_FLAG_SHORT)) {
      expect(Array.from(short).length).toBeLessThanOrEqual(4);
    }
  });
});
