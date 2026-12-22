import { describe, expect, it } from "vitest";

import { toTraditional } from "@/features/list/traditional";

import { LOOKUP_MAX_CHARS } from "./constants";
import { isHan, newCharacters, parseLookup } from "./lookup";

// Seam: what a lookup takes (phase 13 issue 02). Pure: no React, no Next,
// no database — the owner's 「你可以输入一个或者多个文字」 becomes a list
// of characters in the order typed.

/**
 * `n` distinct characters from the unified block's start (一, 丁, …) that
 * the conversion to Traditional leaves alone, so that the cap is counted on
 * what was asked for.
 */
function distinct(n: number): string[] {
  const chars: string[] = [];
  for (let code = 0x4e00; chars.length < n; code += 1) {
    const char = String.fromCodePoint(code);
    if (isHan(char) && toTraditional(char) === char) chars.push(char);
  }
  return chars;
}

describe("isHan", () => {
  it("takes a Han ideograph from every block", () => {
    for (const char of ["永", "媽", "㐀", "豈", "𠮷"]) {
      expect(isHan(char)).toBe(true);
    }
  });

  it("refuses what is not one: radicals, symbols, punctuation, letters, digits, kana, hangul", () => {
    for (const char of ["⻋", "⼀", "〇", "〡", "，", "。", "！", "a", "A", "1", "１", "あ", "한", " "]) {
      expect(isHan(char)).toBe(false);
    }
  });

  it("refuses an empty string and more than one character", () => {
    expect(isHan("")).toBe(false);
    expect(isHan("媽走")).toBe(false);
  });
});

describe("parseLookup", () => {
  it("takes one character", () => {
    expect(parseLookup("媽")).toEqual({ ok: true, chars: ["媽"], skipped: [] });
  });

  it("takes several in the order typed, joined or apart", () => {
    expect(parseLookup("你好嗎")).toEqual({ ok: true, chars: ["你", "好", "嗎"], skipped: [] });
    expect(parseLookup("媽 走\n跑")).toEqual({ ok: true, chars: ["媽", "走", "跑"], skipped: [] });
    expect(parseLookup("  媽  ")).toEqual({ ok: true, chars: ["媽"], skipped: [] });
  });

  it("shows a character typed twice once, at its first place", () => {
    expect(parseLookup("爸爸媽媽")).toEqual({ ok: true, chars: ["爸", "媽"], skipped: [] });
  });

  // Phase 14 (RULE-8; the owner: 「即使我查字的时候输入的是简体，但最终
  // 查询到的应该是对应的繁体字」).
  it("answers Simplified with the Traditional form", () => {
    expect(parseLookup("妈书")).toEqual({ ok: true, chars: ["媽", "書"], skipped: [] });
    expect(parseLookup("后")).toEqual({ ok: true, chars: ["後"], skipped: [] });
    expect(parseLookup("妈a书，")).toEqual({
      ok: true,
      chars: ["媽", "書"],
      skipped: ["a", "，"],
    });
  });

  it("reads the typed text as words before it splits: 头发 is 頭 and 髮", () => {
    expect(parseLookup("头发")).toEqual({ ok: true, chars: ["頭", "髮"], skipped: [] });
    expect(parseLookup("周末")).toEqual({ ok: true, chars: ["週", "末"], skipped: [] });
  });

  it("shows one cell for a character typed in both scripts, and leaves Traditional as typed", () => {
    expect(parseLookup("妈 媽")).toEqual({ ok: true, chars: ["媽"], skipped: [] });
    expect(parseLookup("裡著線")).toEqual({ ok: true, chars: ["裡", "著", "線"], skipped: [] });
    expect(parseLookup("岩")).toEqual({ ok: true, chars: ["岩"], skipped: [] });
  });

  it("skips what is not a character and names each once, in order; spaces are not named", () => {
    expect(parseLookup("媽a走b，a跑")).toEqual({
      ok: true,
      chars: ["媽", "走", "跑"],
      skipped: ["a", "b", "，"],
    });
  });

  it("reads a character outside the Basic Plane as one", () => {
    expect(parseLookup("𠮷家")).toEqual({ ok: true, chars: ["𠮷", "家"], skipped: [] });
  });

  it("is empty with nothing Chinese in it", () => {
    expect(parseLookup("")).toEqual({ ok: false, reason: "empty" });
    expect(parseLookup("   ")).toEqual({ ok: false, reason: "empty" });
    expect(parseLookup("abc 123，。")).toEqual({ ok: false, reason: "empty" });
  });

  it(`takes ${LOOKUP_MAX_CHARS} characters and no more`, () => {
    expect(parseLookup(distinct(LOOKUP_MAX_CHARS).join(""))).toEqual({
      ok: true,
      chars: distinct(LOOKUP_MAX_CHARS),
      skipped: [],
    });
    expect(parseLookup(distinct(LOOKUP_MAX_CHARS + 1).join(""))).toEqual({
      ok: false,
      reason: "too_many",
    });
  });

  it("counts repeats once towards the cap", () => {
    const fiftyAndAgain = [...distinct(LOOKUP_MAX_CHARS), "一"].join("");
    expect(parseLookup(fiftyAndAgain)).toEqual({
      ok: true,
      chars: distinct(LOOKUP_MAX_CHARS),
      skipped: [],
    });
  });
});

describe("newCharacters", () => {
  it("keeps the lookup's order and leaves out what the List already has", () => {
    expect(newCharacters(["媽", "走", "跑"], ["走", "爸"])).toEqual(["媽", "跑"]);
  });

  it("is everything for an empty List and nothing for one that has it all", () => {
    expect(newCharacters(["媽", "走"], [])).toEqual(["媽", "走"]);
    expect(newCharacters(["媽", "走"], ["媽", "走", "跑"])).toEqual([]);
  });
});
