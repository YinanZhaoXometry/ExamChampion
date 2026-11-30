import type { Metadata } from "next";
import type { ReactNode } from "react";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";

import { auth } from "@/features/auth";

// 讀會話的 layout 宣告為可阻塞（同 src/app/page.tsx 的 instant 約定）。
export const instant = false;

// The page title (phase 6): the root layout's default names the List.
export const metadata: Metadata = { title: "題庫管理後台 | Exam Champion" };

/**
 * /admin layout —— role 門禁的第二層（AD-4 / spec B9）：
 * proxy 只查會話存在性，這裡經 auth.api.getSession() 複查 role；
 * 非 admin 直接渲染無權限態（服務端攔截，非僅 UI 隱藏）。
 */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) redirect("/login");

  if (session.user.role !== "admin") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f6f7fb] px-6">
        <div className="w-full max-w-md rounded-2xl border border-[#e2e8f0] bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-extrabold text-[#1e293b]">無權限</h1>
          <p className="mt-2 text-sm text-[#64748b]">
            題庫管理後台僅限網站管理員使用。
          </p>
          <Link
            href="/math"
            className="mt-4 inline-block rounded-full bg-[#2563eb] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1d4ed8]"
          >
            返回首頁
          </Link>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f7fb]">
      <header className="border-b border-[#e2e8f0] bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <h1 className="text-lg font-extrabold text-[#1e293b]">題庫管理後台</h1>
          <Link
            href="/math"
            className="text-sm text-[#64748b] transition-colors hover:text-[#1e293b]"
          >
            返回學生端
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
    </div>
  );
}
