/**
 * The page shell's model (phase 7 issue 01; phase 9 issue 02, the synapse
 * sidebar): pure, so the seam runs in node. It says which subject a path
 * belongs to, which nav items the sidebar groups show, and which item a
 * screen marks — now search-aware, so 題庫 and 奧數 (both /math/bank) stay
 * distinct. No screen passes its subject by hand; icons are lucide names
 * the client shell maps to components.
 */

import type { SignedInUser } from "@/features/auth/session";

/** The app's two subjects, as the glossary names them: 語文 and 數學. */
export type Subject = "chinese" | "math";
/** `none` off both subjects: /admin, the sign-in page, an unknown path. */
export type ShellSubject = Subject | "none";

/** Who is signed in, as the shell needs them: the corner shows the name and offers the back office to an admin. */
export type ShellUser = Pick<SignedInUser, "name" | "email" | "role">;

export type NavItem = {
  href: string;
  label: string;
  /** A lucide icon name; the client shell renders it. */
  icon: string;
};

/**
 * 奧數 (phase 9, owner 2026-12-03): the bank filtered to the 奧數 topic
 * tag. The bank screen resolves `?topic=` by tag id first, then by tag
 * name, so the link works before the tag exists and never dead-ends.
 */
export const OLYMPIAD_HREF = "/math/bank?topic=%E5%A5%A7%E6%95%B8";

/** The sidebar's groups: what shows, in order, per subject (phase 9 issue 02). */
export const NAV_GROUPS: Readonly<
  Record<Subject, ReadonlyArray<{ label: string; items: readonly NavItem[] }>>
> = {
  chinese: [
    {
      label: "語文",
      items: [
        { href: "/list", label: "字庫", icon: "book-open" },
        // 查字 (phase 13): the character lookup, which files into the List.
        { href: "/lookup", label: "查字", icon: "search" },
        { href: "/print", label: "列印練習紙", icon: "printer" },
        { href: "/marking", label: "批改", icon: "check-circle" },
      ],
    },
  ],
  math: [
    {
      label: "數學",
      items: [
        { href: "/math", label: "首頁", icon: "home" },
        { href: "/math/bank", label: "題庫", icon: "library" },
        { href: OLYMPIAD_HREF, label: "奧數", icon: "trophy" },
        { href: "/math/book", label: "學習本", icon: "notebook-pen" },
        { href: "/math/print", label: "列印練習", icon: "printer" },
        { href: "/math/settings", label: "設定", icon: "settings" },
      ],
    },
  ],
};

/**
 * The sidebar's groups: both subjects, in order — 語文, then 數學
 * (fix/subject-switch, owner 2026-12-03: 「需要能选择科目」). The shell shows
 * them all on every screen, so the other subject is always one click away.
 * Phase 9's issue 02 said "grouped nav 語文/數學" but shipped only the
 * on-screen subject's group, which left 數學 unreachable from a 語文 screen.
 */
export function sidebarGroups(): ReadonlyArray<{
  label: string;
  items: readonly NavItem[];
}> {
  return [...NAV_GROUPS.chinese, ...NAV_GROUPS.math];
}

/** The admin-only group, shown under the subject groups for an admin. */
export const ADMIN_NAV: { label: string; items: readonly NavItem[] } = {
  label: "管理",
  items: [{ href: "/admin", label: "題庫管理後台", icon: "shield" }],
};

/** The subject's nav items flattened (the switch's home, tests). */
export function navItemsFor(
  subject: Subject,
): readonly NavItem[] {
  return NAV_GROUPS[subject].flatMap((group) => group.items);
}

/** A path without its trailing slashes; the root stays `/`. */
export function stripTrailingSlash(pathname: string): string {
  return pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
}

/** Whether a path is the prefix itself or continues after its slash. */
export function isUnder(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

/** The subject on screen; whole path segments only, a trailing slash ignored. */
export function shellSubject(rawPathname: string): ShellSubject {
  const pathname = stripTrailingSlash(rawPathname);
  if (
    isUnder(pathname, "/list") ||
    isUnder(pathname, "/lookup") ||
    isUnder(pathname, "/print") ||
    isUnder(pathname, "/marking")
  ) {
    return "chinese";
  }
  if (isUnder(pathname, "/math")) {
    return "math";
  }
  return "none";
}

/**
 * A screen below a nav item marks that item. Every 數學 screen sits under
 * /math, so 練習 is named here rather than found by prefix.
 */
const PARENT: ReadonlyArray<{ under: string; marks: string }> = [
  { under: "/print", marks: "/print" }, // the Sheet preview marks 列印練習紙
  { under: "/marking", marks: "/marking" }, // a marking view marks 批改
  { under: "/math/practice", marks: "/math/book" }, // 練習 marks 學習本
  { under: "/math/print", marks: "/math/print" }, // a detail marks 列印練習
];

/**
 * The nav item a screen marks: its own when it is one, else its parent's.
 * Phase 9: an item with a search part (奧數) only marks on that exact
 * search, and a plain path never marks it — /math/bank marks 題庫, not
 * 奧數. Null on a screen outside the row.
 */
export function currentNavItem(
  subject: Subject,
  rawPathname: string,
  search: string,
): NavItem | null {
  const pathname = stripTrailingSlash(rawPathname);
  const items = navItemsFor(subject);
  const withSearch = items.find(
    (item) =>
      item.href.includes("?") &&
      item.href === pathname + (search.startsWith("?") ? search : `?${search}`),
  );
  if (withSearch) return withSearch;
  const marked =
    items.find((item) => item.href === pathname)?.href ??
    PARENT.find((rule) => isUnder(pathname, rule.under))?.marks;
  return marked !== undefined && !marked.includes("?")
    ? (items.find((item) => item.href === marked) ?? null)
    : null;
}
