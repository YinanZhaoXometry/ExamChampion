import { describe, expect, it } from "vitest";

import { ANONYMOUS_NAME, cornerName, shownName } from "./display-name";

describe("shownName (phase 6)", () => {
  it("keeps a name of the user's own", () => {
    expect(shownName("示範家長")).toBe("示範家長");
    expect(shownName("")).toBe("");
  });

  it("never shows an email address", () => {
    expect(shownName("someone@example.com")).toBe(ANONYMOUS_NAME);
  });
});

// Seam: the signed-in user → the name the corner shows (phase 7 issue 01;
// ux-app-shell User corner). It is the user's own corner, so the address is
// fine there where the 題庫 would say 匿名.
describe("cornerName (phase 7)", () => {
  it("keeps the name Google sent", () => {
    expect(cornerName({ name: "陳大文", email: "family@example.com" })).toBe("陳大文");
  });

  it("shows the address when the user has no name of their own", () => {
    expect(
      cornerName({ name: "dev@exam-champion.local", email: "dev@exam-champion.local" }),
    ).toBe("dev@exam-champion.local");
    expect(cornerName({ name: "", email: "family@example.com" })).toBe("family@example.com");
  });

  it("never shows 匿名", () => {
    expect(cornerName({ name: "family@example.com", email: "family@example.com" })).not.toBe(
      ANONYMOUS_NAME,
    );
  });
});
