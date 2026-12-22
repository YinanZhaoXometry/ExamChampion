import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import {
  BOX_MM,
  GRID_COLS,
  HINT_SLOT_MM,
  PAGE_HEIGHT_MM,
  PAGE_MARGIN_MM,
  PAGE_WIDTH_MM,
  PINYIN_LINE_MM,
} from "./constants";

/**
 * Seam: the source tree itself (as `src/app/retired-values.test.ts` reads
 * it). The Sheet is laid out in millimetres in layout.ts and drawn by
 * globals.css and the preview page; the preview shows the paper only while
 * they all say the same numbers (phase 12 issues 01–02, phase 15's lattice).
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

  it("the lattice holds GRID_COLS squares of BOX_MM to a row", () => {
    expect(rules(css, ".notebook-grid")[0]).toContain(
      `grid-template-columns: repeat(${GRID_COLS}, ${BOX_MM}mm);`,
    );
  });

  it("a 默寫 square carries the hint area, the band and the square", () => {
    expect(rules(css, ".notebook-recall .notebook-cell")[0]).toContain(
      `height: ${HINT_SLOT_MM + PINYIN_LINE_MM + BOX_MM}mm;`,
    );
    expect(rules(css, ".notebook-hint")[0]).toContain(`height: ${HINT_SLOT_MM}mm;`);
    expect(rules(css, ".notebook-band")[0]).toContain(`height: ${PINYIN_LINE_MM}mm;`);
  });

  it("a 抄寫 square carries the band and the square alone", () => {
    expect(rules(css, ".notebook-copy .notebook-cell")[0]).toContain(
      `height: ${PINYIN_LINE_MM + BOX_MM}mm;`,
    );
  });

  it("the preview page prints with no page margin of its own", () => {
    const page = read("src/app/print/[id]/page.tsx");
    expect(page).toContain('@page { size: A4 portrait; margin: 0; }');
  });
});
