/**
 * The page shell's model (phase 7 issue 01; ux-app-shell EXPERIENCE.md,
 * Information Architecture): pure, so the seam runs in node. It says which
 * subject a path belongs to, which nav row a screen shows, and which item of
 * that row a screen marks. The bar's switch and the row are client components
 * that read the path and ask here; no screen passes its subject by hand.
 */

import type { SignedInUser } from "@/features/auth/session";

/** The app's two subjects, as the glossary names them: 語文 and 數學. */
export type Subject = "chinese" | "math";
/** `none` off both subjects: /admin, the sign-in page, an unknown path. */
export type ShellSubject = Subject | "none";

/** Who is signed in, as the shell needs them: the corner shows the name and offers the back office to an admin. */
export type ShellUser = Pick<SignedInUser, "name" | "email" | "role">;

export type NavItem = { href: string; label: string };

export type SubjectShell = {
  /** The switch's pill. */
  label: string;
  /** Where the switch goes: always the subject's first screen. */
  home: string;
  /** What the subject nav is called for assistive technology. */
  navLabel: string;
  /** In working order; every item is always listed. */
  nav: readonly NavItem[];
};

export const SUBJECTS: Readonly<Record<Subject, SubjectShell>> = {
  chinese: {
    label: "語文",
    home: "/list",
    navLabel: "科目導覽：語文",
    nav: [
      { href: "/list", label: "字庫" },
      { href: "/print", label: "列印練習紙" },
      { href: "/marking", label: "批改" },
    ],
  },
  math: {
    label: "數學",
    home: "/math",
    navLabel: "科目導覽：數學",
    nav: [
      { href: "/math", label: "首頁" },
      { href: "/math/bank", label: "題庫" },
      { href: "/math/book", label: "學習本" },
      { href: "/math/print", label: "列印練習" },
      { href: "/math/settings", label: "設定" },
    ],
  },
};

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
 * The nav item a screen marks: its own when it is one, else its parent's;
 * null on a screen outside the row.
 */
export function currentNavHref(
  subject: Subject,
  rawPathname: string,
): string | null {
  const pathname = stripTrailingSlash(rawPathname);
  const nav = SUBJECTS[subject].nav;
  if (nav.some((item) => item.href === pathname)) {
    return pathname;
  }
  const marked = PARENT.find((rule) => isUnder(pathname, rule.under))?.marks;
  return marked !== undefined && nav.some((item) => item.href === marked)
    ? marked
    : null;
}
