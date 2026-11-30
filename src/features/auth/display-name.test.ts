import { describe, expect, it } from "vitest";

import { ANONYMOUS_NAME, shownName } from "./display-name";

describe("shownName (phase 6)", () => {
  it("keeps a name of the user's own", () => {
    expect(shownName("示範家長")).toBe("示範家長");
    expect(shownName("")).toBe("");
  });

  it("never shows an email address", () => {
    expect(shownName("someone@example.com")).toBe(ANONYMOUS_NAME);
  });
});
