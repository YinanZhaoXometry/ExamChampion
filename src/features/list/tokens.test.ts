import { describe, expect, it } from "vitest";

import { parseTokens } from "./tokens";

// Seam: the paste dialog's word count (client) and planBatchInsert (server)
// read the same split. On its own since phase 14, so that the client never
// loads the Simplified-to-Traditional converter (traditional.test.ts).

describe("parseTokens", () => {
  it("splits on newlines and spaces, trims, and drops empties", () => {
    expect(parseTokens("聰明\n努力 友誼")).toEqual(["聰明", "努力", "友誼"]);
    expect(parseTokens("  聰明  \n\n  努力 ")).toEqual(["聰明", "努力"]);
    expect(parseTokens("")).toEqual([]);
  });
});
