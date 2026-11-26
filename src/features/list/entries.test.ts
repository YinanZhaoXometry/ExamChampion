import { describe, expect, it } from "vitest";

import { validateSingleEntry } from "./entries";

// Seam: the list domain's entry validation (spec, Testing Decisions).
// Behavior: trim, reject empty, reject duplicates anywhere in the List.
describe("validateSingleEntry", () => {
  it("accepts new text and trims surrounding whitespace", () => {
    const result = validateSingleEntry("  聰明  ", []);
    expect(result).toEqual({ ok: true, text: "聰明" });
  });

  it("rejects empty and whitespace-only input", () => {
    expect(validateSingleEntry("", [])).toEqual({ ok: false, reason: "empty" });
    expect(validateSingleEntry("   ", [])).toEqual({ ok: false, reason: "empty" });
  });

  it("rejects a word that already exists in the List, whatever surrounding whitespace", () => {
    const existing = ["聰明", "努力"];
    expect(validateSingleEntry("聰明", existing)).toEqual({
      ok: false,
      reason: "duplicate",
    });
    expect(validateSingleEntry(" 努力 ", existing)).toEqual({
      ok: false,
      reason: "duplicate",
    });
  });

  it("accepts a word whose text only differs by surrounding whitespace from an existing entry", () => {
    expect(validateSingleEntry("努力 ", ["努力"])).toEqual({
      ok: false,
      reason: "duplicate",
    });
  });

  it("accepts any other new word", () => {
    expect(validateSingleEntry("友誼", ["聰明", "努力"])).toEqual({
      ok: true,
      text: "友誼",
    });
  });
});
