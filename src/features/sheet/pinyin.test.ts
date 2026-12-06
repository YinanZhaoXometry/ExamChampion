import { describe, expect, it } from "vitest";

import type { StateCode } from "@/features/list/constants";

import {
  pinyinFor,
  pinyinSyllablesFor,
  planSession,
  syllablesForLine,
} from "./pinyin";

// Seam: session planning (picker → server action). The picker hands the
// picked ids and the Sheet's kind; planSession takes the rows that kind may
// have — a 未會 word joins any Sheet, a 已會 word only a 默寫 Sheet and only
// once its review is due (phase 11) — orders by grade then text, and numbers
// the items 1..n. The server decides it here, so a stale or hand-made picker
// cannot put a 已會 word on a Sheet out of turn.
const NOW = new Date("2026-12-06T09:00:00Z");
const DAY = 24 * 60 * 60 * 1000;
const at = (offsetMs: number) => new Date(NOW.getTime() + offsetMs);

const row = (
  id: string,
  text: string,
  grade: string,
  state: StateCode,
  nextReviewAt: Date | null = null,
) => ({ id, text, grade, state, nextReviewAt });

const copy = { kind: "copy", now: NOW } as const;
const recall = { kind: "recall", now: NOW } as const;

describe("planSession", () => {
  it("keeps only picked 未會 ids, ordered by grade then text, numbered from 1", () => {
    const rows = [
      row("1", "友誼", "p3", "not_known"),
      row("2", "聰明", "p3", "not_known"),
      row("3", "誠實", "p5", "not_known"),
    ];
    const plan = planSession(["3", "2"], rows, copy);
    expect(plan.items).toEqual([
      { index: "1", shengziId: "2", text: "聰明", grade: "p3" },
      { index: "2", shengziId: "3", text: "誠實", grade: "p5" },
    ]);
  });

  it("takes the 未會 words on a 默寫 Sheet too", () => {
    const rows = [row("1", "友誼", "p3", "not_known")];
    expect(planSession(["1"], rows, recall).items).toEqual([
      { index: "1", shengziId: "1", text: "友誼", grade: "p3" },
    ]);
  });

  it("leaves a 已會 word out of a 抄寫 Sheet, due or not", () => {
    const rows = [
      row("1", "聰明", "p3", "known", at(-DAY)),
      row("2", "圖書館", "p3", "known", at(DAY)),
      row("3", "穩固", "p3", "known", null),
    ];
    expect(planSession(["1", "2", "3"], rows, copy)).toEqual({ items: [] });
  });

  it("takes a 已會 word on a 默寫 Sheet once its review is due, and only then", () => {
    const rows = [
      row("1", "聰明", "p3", "known", at(-DAY)),
      row("2", "圖書館", "p3", "known", at(DAY)),
      row("3", "穩固", "p3", "known", null),
    ];
    expect(planSession(["1", "2", "3"], rows, recall).items).toEqual([
      { index: "1", shengziId: "1", text: "聰明", grade: "p3" },
    ]);
  });

  it("counts a review due exactly now as due", () => {
    const rows = [row("1", "聰明", "p3", "known", at(0)), row("2", "圖書館", "p3", "known", at(1))];
    expect(planSession(["1", "2"], rows, recall).items.map((item) => item.shengziId)).toEqual(["1"]);
  });

  it("mixes 未會 and due 已會 words on a 默寫 Sheet in the one order", () => {
    const rows = [
      row("1", "聰明", "p3", "known", at(-DAY)),
      row("2", "友誼", "p3", "not_known"),
      row("3", "誠實", "p5", "known", at(-2 * DAY)),
    ];
    expect(planSession(["3", "1", "2"], rows, recall).items).toEqual([
      { index: "1", shengziId: "2", text: "友誼", grade: "p3" },
      { index: "2", shengziId: "1", text: "聰明", grade: "p3" },
      { index: "3", shengziId: "3", text: "誠實", grade: "p5" },
    ]);
  });

  it("ignores unknown ids", () => {
    expect(planSession(["zz"], [], copy)).toEqual({ items: [] });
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
