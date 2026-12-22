import { describe, expect, it } from "vitest";

import {
  ADMIN_NAV,
  NAV_GROUPS,
  OLYMPIAD_HREF,
  currentNavItem,
  isUnder,
  navItemsFor,
  shellSubject,
  sidebarGroups,
} from "./shell-model";

// Seam: the path → which subject is on screen, which sidebar groups show
// and which item the screen marks (phase 7 issue 01; phase 9 issue 02, the
// synapse sidebar). Pure: no React, no Next.
describe("shellSubject", () => {
  it("names 語文 for its four screens and what lies below them", () => {
    expect(shellSubject("/list")).toBe("chinese");
    expect(shellSubject("/lookup")).toBe("chinese");
    expect(shellSubject("/print")).toBe("chinese");
    expect(shellSubject("/print/6f1a2c3e-0000-4000-8000-000000000001")).toBe("chinese");
    expect(shellSubject("/marking/6f1a2c3e-0000-4000-8000-000000000002")).toBe("chinese");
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
    expect(shellSubject("/lookups")).toBe("none");
    expect(shellSubject("/list/")).toBe("chinese");
    expect(shellSubject("/lookup/")).toBe("chinese");
    expect(shellSubject("/math/")).toBe("math");
  });
});

// Seam: the sidebar's grouped items (phase 9 issue 02).
describe("NAV_GROUPS", () => {
  it("groups 語文 as its four screens, 查字 after 字庫, and 數學 with 奧數 beside 題庫", () => {
    expect(NAV_GROUPS.chinese.flatMap((g) => g.items.map((i) => i.label))).toEqual([
      "字庫",
      "查字",
      "列印練習紙",
      "批改",
    ]);
    expect(NAV_GROUPS.math.flatMap((g) => g.items.map((i) => i.label))).toEqual([
      "首頁",
      "題庫",
      "奧數",
      "學習本",
      "列印練習",
      "設定",
    ]);
  });

  it("keeps 奧數 on the bank path with the topic search", () => {
    const olympiad = NAV_GROUPS.math.flatMap((g) => g.items).find((i) => i.label === "奧數");
    expect(olympiad?.href.startsWith("/math/bank?topic=")).toBe(true);
    expect(decodeURIComponent(olympiad!.href)).toContain("奧數");
  });

  it("every item carries an icon name the shell maps", () => {
    for (const item of [...navItemsFor("chinese"), ...navItemsFor("math"), ...ADMIN_NAV.items]) {
      expect(typeof item.icon).toBe("string");
      expect(item.icon.length).toBeGreaterThan(0);
    }
  });
});

// Seam: the sidebar shows both subjects on every screen (fix/subject-switch,
// owner 2026-12-03), so a 語文 screen still offers 數學 one click away.
describe("sidebarGroups", () => {
  it("lists 語文 and then 數學, on any screen's sidebar", () => {
    expect(sidebarGroups().map((g) => g.label)).toEqual(["語文", "數學"]);
  });

  it("covers both subjects' items, so no screen hides the other subject", () => {
    const hrefs = sidebarGroups().flatMap((g) => g.items.map((i) => i.href));
    expect(hrefs).toContain("/math"); // reachable from a 語文 screen
    expect(hrefs).toContain("/list"); // reachable from a 數學 screen
    expect(hrefs).toContain(OLYMPIAD_HREF);
  });
});

describe("currentNavItem", () => {
  it("marks the screen's own item, its parent below it, and nothing off the row", () => {
    expect(currentNavItem("chinese", "/list", "")?.label).toBe("字庫");
    expect(currentNavItem("chinese", "/lookup", "")?.label).toBe("查字");
    expect(currentNavItem("chinese", "/print/6f1a2c3e-0000-4000-8000-000000000001", "")?.label).toBe("列印練習紙");
    expect(currentNavItem("math", "/math/practice/6f1a2c3e-0000-4000-8000-000000000003", "")?.label).toBe("學習本");
    expect(currentNavItem("math", "/math/print/6f1a2c3e-0000-4000-8000-000000000004", "")?.label).toBe("列印練習");
    expect(currentNavItem("chinese", "/nowhere", "")).toBeNull();
  });

  it("separates 題庫 and 奧數: the search makes the item, a plain path never marks 奧數", () => {
    const olympiadSearch = "?topic=" + encodeURIComponent("奧數");
    expect(currentNavItem("math", "/math/bank", olympiadSearch)?.label).toBe("奧數");
    expect(currentNavItem("math", "/math/bank", "")?.label).toBe("題庫");
    // A different topic still marks 題庫, not 奧數.
    expect(currentNavItem("math", "/math/bank", "?topic=other")?.label).toBe("題庫");
  });
});

describe("isUnder", () => {
  it("matches whole path segments only", () => {
    expect(isUnder("/print", "/print")).toBe(true);
    expect(isUnder("/print/xyz", "/print")).toBe(true);
    expect(isUnder("/printer", "/print")).toBe(false);
  });
});
