import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { MODEL_FONT_FAMILY, MODEL_FONT_STYLESHEET } from "./model-font";

/**
 * Seam: the built font folder and the source tree, as
 * `src/app/retired-values.test.ts` reads it (phase 16). The model character
 * is set in 自由香港楷書 through WOFF2 slices that a browser picks by
 * unicode-range; the Sheet and 查字 show the right glyph only while the
 * stylesheet, the files, `.kai-char` and the cache rule all agree.
 */
const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const folder = join(process.cwd(), "public", MODEL_FONT_STYLESHEET.replace(/^\/+/, "").replace(/\/[^/]+$/, ""));

type Face = { file: string; family: string; weight: string; display: string; ranges: Array<[number, number]> };

/** Every @font-face of the stylesheet: its file, its descriptors, its code points as intervals. */
function faces(css: string): Face[] {
  return [...css.matchAll(/@font-face \{([^}]*)\}/g)].map((match) => {
    const body = match[1];
    const field = (name: string) => body.match(new RegExp(`${name}: ([^;]+);`))?.[1]?.trim();
    const ranges = (field("unicode-range") ?? "")
      .split(",")
      .map((part) => part.trim().match(/^U\+([0-9A-F]+)(?:-([0-9A-F]+))?$/i))
      .map((match) => match && ([parseInt(match[1], 16), parseInt(match[2] ?? match[1], 16)] as [number, number]));
    if (!ranges[0] || ranges.some((range) => !range)) throw new Error(`an unreadable unicode-range: ${field("unicode-range")}`);
    return {
      file: field("src")?.match(/url\("([^"]+)"\)/)?.[1] ?? "",
      family: field("font-family") ?? "",
      weight: field("font-weight") ?? "",
      display: field("font-display") ?? "",
      ranges: ranges as Array<[number, number]>,
    };
  });
}

function codePoint(character: string): number {
  return character.codePointAt(0)!;
}

const css = read(`public${MODEL_FONT_STYLESHEET}`);
const all = faces(css);

describe("the model character's font, as built (phase 16)", () => {
  it("is linked from the root layout under a folder that exists", () => {
    expect(MODEL_FONT_STYLESHEET).toMatch(/^\/fonts\/free-hk-kai-v[\d.]+\/font\.css$/);
    expect(readdirSync(folder)).toContain("font.css");
    expect(read("src/app/layout.tsx")).toContain("<ModelFontStylesheet />");
  });

  it("declares one face per slice, all the same family, swap, regular weight", () => {
    expect(all.length).toBeGreaterThan(100);
    for (const face of all) {
      expect(face.family).toBe(`"${MODEL_FONT_FAMILY}"`);
      expect(face.weight).toBe("400");
      expect(face.display).toBe("swap");
    }
  });

  it("declares every slice file once, and no file that is not there", () => {
    const declared = all.map((face) => face.file);
    const present = readdirSync(folder).filter((name) => name.endsWith(".woff2"));
    expect(new Set(declared).size).toBe(declared.length);
    expect([...declared].sort()).toEqual(present.sort());
  });

  it("gives every code point to one slice", () => {
    const seen = new Set<number>();
    let count = 0;
    for (const face of all) {
      for (const [from, to] of face.ranges) {
        for (let code = from; code <= to; code++) {
          expect(seen.has(code), `U+${code.toString(16)} in two slices`).toBe(false);
          seen.add(code);
          count++;
        }
      }
    }
    // The font's Han characters, and what a 生字詞 can be written with beside them.
    expect(count).toBeGreaterThan(4_800);
  });

  it("draws the owner's example and its neighbours, and leaves the rest to the system Kai", () => {
    const slicesOf = (character: string) => all.filter((face) => face.ranges.some(([from, to]) => from <= codePoint(character) && codePoint(character) <= to));
    for (const character of "趙媽長裡衞飛掬，。A") {
      expect(slicesOf(character), character).toHaveLength(1);
    }
    // Outside the font: a supplementary-plane character and an Extension A one.
    for (const character of "𨋢㷇") {
      expect(slicesOf(character), character).toHaveLength(0);
    }
  });

  it("is the first family of .kai-char, the system Kai behind it", () => {
    const rule = read("src/app/globals.css").match(/\n\.kai-char \{([^}]*)\}/)?.[1] ?? "";
    expect(rule).toContain(`font-family: "${MODEL_FONT_FAMILY}", "Kaiti TC", "BiauKai", "DFKai-SB", serif;`);
  });

  it("is cached for good, as a built folder that never changes in place may be", () => {
    const config = read("next.config.ts");
    expect(config).toContain('source: "/fonts/:path*"');
    expect(config).toContain('"Cache-Control", value: "public, max-age=31536000, immutable"');
  });

  it("keeps the licensor's licence and the notice of what was changed beside the slices", () => {
    const licence = readFileSync(join(folder, "LICENSE.txt"), "utf8");
    const notice = readFileSync(join(folder, "NOTICE.txt"), "utf8");
    expect(licence).toContain("Attribution 4.0 International");
    expect(notice).toContain("https://creativecommons.org/licenses/by/4.0/");
    expect(notice).toContain("sha256 b83308bfe4772b5c02fb5364cafbcf25288e5904416229c3145e3b4c43dd5a54");
    expect(notice).toContain("Overlapping contours merged");
  });
});
