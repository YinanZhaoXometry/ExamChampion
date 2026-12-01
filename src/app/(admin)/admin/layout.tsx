import type { Metadata } from "next";
import type { ReactNode } from "react";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AppHeader } from "@/app/_components/app-header";
import { auth } from "@/features/auth";
import { signedInUserOf } from "@/features/auth/session";

import { PRIMARY_BUTTON_CLASS } from "@/app/_components/button";

// 讀會話的 layout 宣告為可阻塞（同 src/app/page.tsx 的 instant 約定）。
export const instant = false;

// 分頁標題：本頁的名字套上根佈局的模板（phase 6 立於此，phase 7 issue 04 改為短名）。
export const metadata: Metadata = { title: "題庫管理後台" };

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
      <div className="min-h-screen bg-[#f6f7fb]">
        <AppHeader title="題庫管理後台" user={signedInUserOf(session.user)} />
        <main className="mx-auto max-w-4xl px-6 py-6">
          <div className="mx-auto max-w-md rounded-2xl border border-[#e2e8f0] bg-white p-8 text-center shadow-sm">
            <h2 className="text-lg font-extrabold text-[#1e293b]">無權限</h2>
            <p className="mt-2 text-sm text-[#64748b]">
              題庫管理後台僅限網站管理員使用。
            </p>
            <Link
              href="/math"
              className={`mt-4 ${PRIMARY_BUTTON_CLASS}`}
            >
              返回首頁
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f7fb]">
      {/* Neither subject is current here and no row shows (phase 7 issue 03). */}
      <AppHeader title="題庫管理後台" user={signedInUserOf(session.user)} wide />
      <main className="mx-auto max-w-7xl px-6 py-6">{children}</main>
    </div>
  );
}
