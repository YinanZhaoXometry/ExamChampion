import { describe, expect, it } from "vitest";

import {
  pinyinFor,
  pinyinSyllablesFor,
  planSession,
  syllablesForLine,
} from "./pinyin";

// Seam: session planning (picker → server action). The picker hands the
// picked ids; planSession intersects them with the rows that are still
// not-known, orders by grade then text, and numbers the items 1..n.
const row = (id: string, text: string, grade: string, state: string) => ({
  id,
  text,
  grade,
  state,
});

describe("planSession", () => {
  it("keeps only picked ids, ordered by grade then text, numbered from 1", () => {
    const rows = [
      row("1", "友誼", "p3", "not_known"),
      row("2", "聰明", "p3", "not_known"),
      row("3", "誠實", "p5", "not_known"),
    ];
    const plan = planSession(["3", "2"], rows);
    expect(plan.items).toEqual([
      { index: "1", shengziId: "2", text: "聰明", grade: "p3" },
      { index: "2", shengziId: "3", text: "誠實", grade: "p5" },
    ]);
  });

  it("drops ids that are no longer not-known (picked before someone else's marking)", () => {
    const rows = [row("1", "聰明", "p3", "known")];
    expect(planSession(["1"], rows)).toEqual({ items: [] });
  });

  it("ignores unknown ids", () => {
    expect(planSession(["zz"], [])).toEqual({ items: [] });
  });
});

// Seam: the pinyin wrapper. pinyin-pro is deterministic; these pin the
// behavior the sheet depends on (tone marks; a word stays one unit).
describe("pinyinFor", () => {
  it("returns tone-marked pinyin for a word", () => {
    expect(pinyinFor("聰明")).toBe("cōng míng");
    expect(pinyinFor("友誼")).toBe("yǒu yì");
  });

  it("returns an empty string for empty input", () => {
    expect(pinyinFor("")).toBe("");
  });

  it("drops the 生字詞's own characters: what pinyin-pro has no reading for comes back unchanged", () => {
    // Left in, a rare character or a letter would be its own "pinyin" and so
    // print an asked character on a recall Sheet (RULE-4).
    expect(pinyinFor("𨋢")).toBe("");
    expect(pinyinFor("A字")).toBe("zì");
    expect(pinyinFor("２字")).toBe("zì");
  });
});

// Seam: per-character pinyin (phase 8 issue 02) — one syllable per box.
describe("pinyinSyllablesFor", () => {
  it("gives one syllable per character, aligned by position", () => {
    expect(pinyinSyllablesFor("聰明")).toEqual(["cōng", "míng"]);
    expect(pinyinSyllablesFor("友誼")).toEqual(["yǒu", "yì"]);
    expect(pinyinSyllablesFor("圖書館")).toEqual(["tú", "shū", "guǎn"]);
  });

  it("empties the syllable of a character with no reading (RULE-4)", () => {
    expect(pinyinSyllablesFor("A字")).toEqual(["", "zì"]);
    expect(pinyinSyllablesFor("𨋢")).toEqual([""]);
  });

  it("returns an empty array for empty input", () => {
    expect(pinyinSyllablesFor("")).toEqual([]);
  });
});

// Seam: the stored line split for the boxes (phase 8 issue 02) — only a
// one-to-one line splits; anything else is the whole line above the row.
describe("syllablesForLine", () => {
  it("splits a line whose syllables line up with the characters", () => {
    expect(syllablesForLine("cōng míng", 2)).toEqual(["cōng", "míng"]);
  });

  it("refuses a count mismatch, blank padded lines and empty lines", () => {
    expect(syllablesForLine("cōng", 2)).toBeNull();
    expect(syllablesForLine("cōng  míng ", 2)).toEqual(["cōng", "míng"]);
    expect(syllablesForLine("", 2)).toBeNull();
    expect(syllablesForLine("   ", 2)).toBeNull();
  });
});
