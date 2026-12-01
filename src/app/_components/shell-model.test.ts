import { describe, expect, it } from "vitest";

import { SUBJECTS, currentNavHref, shellSubject } from "./shell-model";

// Seam: the path → which subject is on screen, which nav row shows and which
// item it marks (phase 7 issue 01; ux-app-shell EXPERIENCE.md, Information
// Architecture). Pure: no React, no Next.
describe("shellSubject (phase 7)", () => {
  it("names 語文 for its three screens and what lies below them", () => {
    expect(shellSubject("/list")).toBe("chi");
    expect(shellSubject("/print")).toBe("chi");
    expect(shellSubject("/print/6f1a2c3e-0000-4000-8000-000000000001")).toBe("chi");
    expect(shellSubject("/marking/6f1a2c3e-0000-4000-8000-000000000002")).toBe("chi");
  });

  it("names 數學 for everything under /math", () => {
    for (const path of [
      "/math",
      "/math/bank",
      "/math/book",
      "/math/practice/6f1a2c3e-0000-4000-8000-000000000003",
      "/math/print",
      "/math/print/6f1a2c3e-0000-4000-8000-000000000004",
      "/math/settings",
    ]) {
      expect(shellSubject(path)).toBe("math");
    }
  });

  it("names no subject for /admin, the sign-in page and an unknown path", () => {
    expect(shellSubject("/admin")).toBe("none");
    expect(shellSubject("/admin/anything")).toBe("none");
    expect(shellSubject("/login")).toBe("none");
    expect(shellSubject("/")).toBe("none");
    expect(shellSubject("/nowhere")).toBe("none");
  });

  it("matches whole path segments and ignores a trailing slash", () => {
    expect(shellSubject("/mathematics")).toBe("none");
    expect(shellSubject("/printer")).toBe("none");
    expect(shellSubject("/list/")).toBe("chi");
    expect(shellSubject("/math/")).toBe("math");
  });
});

describe("the two nav rows (phase 7)", () => {
  it("語文: 字庫, 列印練習紙, 批改, and the switch goes to the 字庫", () => {
    expect(SUBJECTS.chi.label).toBe("語文");
    expect(SUBJECTS.chi.home).toBe("/list");
    expect(SUBJECTS.chi.nav.map((item) => [item.href, item.label])).toEqual([
      ["/list", "字庫"],
      ["/print", "列印練習紙"],
      ["/marking", "批改"],
    ]);
  });

  it("數學: 首頁, 題庫, 學習本, 列印練習, 設定, and the switch goes to /math", () => {
    expect(SUBJECTS.math.label).toBe("數學");
    expect(SUBJECTS.math.home).toBe("/math");
    expect(SUBJECTS.math.nav.map((item) => [item.href, item.label])).toEqual([
      ["/math", "首頁"],
      ["/math/bank", "題庫"],
      ["/math/book", "學習本"],
      ["/math/print", "列印練習"],
      ["/math/settings", "設定"],
    ]);
  });
});

describe("currentNavHref (phase 7)", () => {
  it("marks the screen itself", () => {
    expect(currentNavHref("chi", "/list")).toBe("/list");
    expect(currentNavHref("chi", "/marking")).toBe("/marking");
    expect(currentNavHref("math", "/math")).toBe("/math");
    expect(currentNavHref("math", "/math/settings")).toBe("/math/settings");
  });

  it("marks a child screen's parent", () => {
    // A Sheet preview marks 列印練習紙; a marking view marks 批改.
    expect(currentNavHref("chi", "/print/6f1a2c3e-0000-4000-8000-000000000001")).toBe("/print");
    expect(currentNavHref("chi", "/marking/6f1a2c3e-0000-4000-8000-000000000002")).toBe("/marking");
    // 練習 marks 學習本, though it sits under /math like every 數學 screen.
    expect(currentNavHref("math", "/math/practice/6f1a2c3e-0000-4000-8000-000000000003")).toBe("/math/book");
    // A 列印練習 detail marks 列印練習.
    expect(currentNavHref("math", "/math/print/6f1a2c3e-0000-4000-8000-000000000004")).toBe("/math/print");
  });

  it("marks nothing on a screen outside the row", () => {
    expect(currentNavHref("math", "/math/dev/md")).toBeNull();
    expect(currentNavHref("chi", "/nowhere")).toBeNull();
  });

  it("ignores a trailing slash", () => {
    expect(currentNavHref("chi", "/print/")).toBe("/print");
  });
});
