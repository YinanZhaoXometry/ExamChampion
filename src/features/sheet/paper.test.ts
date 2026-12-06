import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import {
  PAGE_HEIGHT_MM,
  PAGE_MARGIN_MM,
  PAGE_WIDTH_MM,
  ROW_GAP_MM,
  WORD_GAP_MM,
} from "./constants";

/**
 * Seam: the source tree itself (as `src/app/retired-values.test.ts` reads
 * it). The Sheet is laid out in millimetres in layout.ts and drawn by
 * globals.css and the preview page; the preview shows the paper only while
 * they all say the same numbers (phase 12 issues 01–02).
 */
const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

/** Every block declared for exactly this selector, in order. */
function rules(css: string, selector: string): string[] {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return [...css.matchAll(new RegExp(`(?:^|\\n)[ \\t]*${escaped} \\{([^}]*)\\}`, "g"))].map(
    (match) => match[1],
  );
}

describe("the paper, in the constants and in the CSS", () => {
  const css = read("src/app/globals.css");

  it("a page is A4 with the margin the constants name", () => {
    const [page] = rules(css, ".print-page");
    expect(page).toContain(`width: ${PAGE_WIDTH_MM}mm;`);
    expect(page).toContain(`min-height: ${PAGE_HEIGHT_MM}mm;`);
    expect(page).toContain(`padding: ${PAGE_MARGIN_MM}mm;`);
  });

  it("two 生字詞 of a row stand WORD_GAP_MM apart", () => {
    expect(rules(css, ".sheet-row")[0]).toContain(`column-gap: ${WORD_GAP_MM}mm;`);
  });

  it("two rows stand ROW_GAP_MM apart on paper — the last word wins", () => {
    const gaps = rules(css, ".sheet-rows");
    expect(gaps.at(-1)).toContain(`gap: ${ROW_GAP_MM}mm;`);
  });

  it("the preview page prints with no page margin of its own", () => {
    const page = read("src/app/print/[id]/page.tsx");
    expect(page).toContain('@page { size: A4 portrait; margin: 0; }');
  });
});
