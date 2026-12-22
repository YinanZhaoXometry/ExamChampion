import { describe, expect, it } from "vitest";

import { planBatchInsert, validateEditEntry, validateHint, validateSingleEntry } from "./entries";

// Seam: the list domain's entry logic (spec, Testing Decisions).
// validateSingleEntry: trim, reject empty, reject duplicates anywhere in the List.
// Phase 14 (RULE-8): every text goes through toTraditional first, so a duplicate
// is decided on the Traditional text.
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

  // Phase 14 (RULE-8): Simplified typed in, Traditional stored.
  it("stores the Traditional form of a Simplified word", () => {
    expect(validateSingleEntry("聪明", [])).toEqual({ ok: true, text: "聰明" });
    expect(validateSingleEntry("  书  ", [])).toEqual({ ok: true, text: "書" });
    expect(validateSingleEntry("头发", [])).toEqual({ ok: true, text: "頭髮" });
  });

  it("decides a duplicate on the Traditional text, whichever script was typed", () => {
    expect(validateSingleEntry("聪明", ["聰明"])).toEqual({ ok: false, reason: "duplicate" });
    expect(validateSingleEntry("聰明", ["聰明"])).toEqual({ ok: false, reason: "duplicate" });
    expect(validateSingleEntry("聰明", [])).toEqual({ ok: true, text: "聰明" });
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

  // Phase 14 (RULE-8): each token converts on its own, so a Traditional word
  // pasted beside a Simplified one is left as it was.
  it("converts each token, and collapses repeats across the scripts", () => {
    expect(planBatchInsert("书 头发 书\n聰明 聪明", ["聰明"])).toEqual({
      toInsert: ["書", "頭髮"],
      skipped: ["書", "聰明", "聰明"],
    });
    expect(planBatchInsert("聪明 長征", [])).toEqual({
      toInsert: ["聰明", "長征"],
      skipped: [],
    });
  });
});

// validateEditEntry: the edit path (slice 06) — the row's own current text
// never counts as its own duplicate.
describe("validateEditEntry", () => {
  const rows = [
    { id: "a", text: "聰明" },
    { id: "b", text: "努力" },
  ];

  it("accepts keeping the row's own text", () => {
    expect(validateEditEntry("a", "聰明", rows)).toEqual({ ok: true, text: "聰明" });
  });

  it("accepts a new text and trims it", () => {
    expect(validateEditEntry("a", "  友誼 ", rows)).toEqual({ ok: true, text: "友誼" });
  });

  it("rejects another row's exact text", () => {
    expect(validateEditEntry("a", "努力", rows)).toEqual({
      ok: false,
      reason: "duplicate",
    });
  });

  it("rejects empty input", () => {
    expect(validateEditEntry("a", "  ", rows)).toEqual({ ok: false, reason: "empty" });
  });

  it("treats text as free once its own row is gone from the List", () => {
    // rows no longer hold the removed row, so its old text is claimable.
    expect(validateEditEntry("b", "聰明", [{ id: "b", text: "努力" }])).toEqual({
      ok: true,
      text: "聰明",
    });
  });

  // Phase 14 (RULE-8).
  it("stores the Traditional form of a Simplified text, and matches duplicates across the scripts", () => {
    expect(validateEditEntry("a", "头发", rows)).toEqual({ ok: true, text: "頭髮" });
    expect(validateEditEntry("a", "努力", rows)).toEqual({ ok: false, reason: "duplicate" });
  });
});

// validateHint: the hint of a 生字詞 (phase 4 issue 03; stage-2 PRD FR-10).
// Optional, trimmed, at most twenty characters — counted by character.
describe("validateHint", () => {
  it("trims the hint, and an empty one clears it", () => {
    expect(validateHint("  學校  ")).toEqual({ ok: true, hint: "學校" });
    expect(validateHint("   ")).toEqual({ ok: true, hint: "" });
  });

  it("accepts twenty characters and refuses twenty-one", () => {
    expect(validateHint("一".repeat(20))).toEqual({ ok: true, hint: "一".repeat(20) });
    expect(validateHint("一".repeat(21))).toEqual({ ok: false, reason: "hint_too_long" });
  });

  it("counts characters, not UTF-16 units", () => {
    expect(validateHint("𠮷".repeat(20))).toEqual({ ok: true, hint: "𠮷".repeat(20) });
    expect(validateHint("𠮷".repeat(21))).toEqual({ ok: false, reason: "hint_too_long" });
  });

  // Phase 14 (RULE-8): a hint is Chinese text the Sheet prints.
  it("stores the Traditional form of a Simplified hint, and leaves a Traditional one as typed", () => {
    expect(validateHint("妈妈的手")).toEqual({ ok: true, hint: "媽媽的手" });
    expect(validateHint("著名")).toEqual({ ok: true, hint: "著名" });
  });
});
