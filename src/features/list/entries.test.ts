import { describe, expect, it } from "vitest";

import { parseTokens, planBatchInsert, validateSingleEntry } from "./entries";

// Seam: the list domain's entry logic (spec, Testing Decisions).
// validateSingleEntry: trim, reject empty, reject duplicates anywhere in the List.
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

// parseTokens + planBatchInsert: the paste path (slice 03).
describe("parseTokens", () => {
  it("splits on newlines and spaces, trims, and drops empties", () => {
    expect(parseTokens("聰明\n努力 友誼")).toEqual(["聰明", "努力", "友誼"]);
    expect(parseTokens("  聰明  \n\n  努力 ")).toEqual(["聰明", "努力"]);
    expect(parseTokens("")).toEqual([]);
  });
});

describe("planBatchInsert", () => {
  it("plans all-new tokens for insertion in order", () => {
    expect(planBatchInsert("聰明 努力", [])).toEqual({
      toInsert: ["聰明", "努力"],
      skipped: [],
    });
  });

  it("skips tokens already in the List", () => {
    expect(planBatchInsert("聰明 努力 友誼", ["努力"])).toEqual({
      toInsert: ["聰明", "友誼"],
      skipped: ["努力"],
    });
  });

  it("collapses duplicates inside the batch, keeping the first occurrence", () => {
    expect(planBatchInsert("聰明 努力 聰明", [])).toEqual({
      toInsert: ["聰明", "努力"],
      skipped: ["聰明"],
    });
  });

  it("returns empty plans for an empty block", () => {
    expect(planBatchInsert("  \n ", [])).toEqual({ toInsert: [], skipped: [] });
  });
});
