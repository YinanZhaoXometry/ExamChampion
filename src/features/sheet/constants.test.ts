import { describe, expect, it } from "vitest";

import { KINDS, isSheetKind, kindLabel } from "./constants";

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
