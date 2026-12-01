"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { PRIMARY_BUTTON_CLASS } from "./button";
import { isUnder, stripTrailingSlash } from "./shell-model";

/**
 * The not-found card (phase 7 issue 06; ux-app-shell EXPERIENCE.md,
 * Component Patterns, Not-found card): 找不到這一頁, one body line, one
 * primary button — 返回首頁 under /math, 返回字庫 elsewhere. Under the page
 * shell the bar's h1 already says 找不到這一頁, so the card adds no title;
 * bare, with no session, the title is the page's h1.
 */
export function NotFoundCard({ bare }: { bare: boolean }) {
  const pathname = stripTrailingSlash(usePathname());
  const back = isUnder(pathname, "/math")
    ? { href: "/math", label: "返回首頁", name: "首頁" }
    : { href: "/list", label: "返回字庫", name: "字庫" };

  return (
    <div className="rounded-2xl border border-[#e2e8f0] bg-white p-8 text-center shadow-sm">
      {bare ? (
        <h1 className="text-lg font-extrabold text-[#1e293b]">找不到這一頁</h1>
      ) : null}
      <p className={`text-sm text-[#64748b] ${bare ? "mt-2" : ""}`}>
        請檢查網址，或回到{back.name}。
      </p>
      <Link href={back.href} className={`mt-4 ${PRIMARY_BUTTON_CLASS}`}>
        {back.label}
      </Link>
    </div>
  );
}
