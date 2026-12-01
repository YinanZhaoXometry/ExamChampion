import { describe, expect, it } from "vitest";

import { toRole } from "./role";

// Seam: the role column's string → the two values the app knows (phase 7
// issue 01; the page shell's corner offers the back office to an admin).
describe("toRole (phase 7)", () => {
  it("keeps the two roles of the column", () => {
    expect(toRole("admin")).toBe("admin");
    expect(toRole("user")).toBe("user");
  });

  it("reads anything else as a plain user", () => {
    expect(toRole("")).toBe("user");
    expect(toRole("Admin")).toBe("user");
    expect(toRole("owner")).toBe("user");
  });
});
