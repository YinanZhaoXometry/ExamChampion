"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * The not-found card (phase 7 issue 06; ux-app-shell EXPERIENCE.md,
 * Component Patterns, Not-found card): 找不到這一頁, one body line, one
 * primary button — 返回首頁 under /math, 返回字庫 elsewhere. The title is
 * the page's h1 when the card stands bare, an h2 under the page shell,
 * whose bar carries the h1.
 */
export function NotFoundCard({ heading }: { heading: "h1" | "h2" }) {
  const pathname = usePathname();
  const math = pathname === "/math" || pathname.startsWith("/math/");
  const Heading = heading;

  return (
    <div className="rounded-2xl border border-[#e2e8f0] bg-white p-8 text-center shadow-sm">
      <Heading className="text-lg font-extrabold text-[#1e293b]">找不到這一頁</Heading>
      <p className="mt-2 text-sm text-[#64748b]">請檢查網址，或回到{math ? "首頁" : "字庫"}。</p>
      <Link
        href={math ? "/math" : "/list"}
        className="mt-4 inline-block rounded-xl bg-[#4f46e5] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#4338ca]"
      >
        {math ? "返回首頁" : "返回字庫"}
      </Link>
    </div>
  );
}
