import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";

// 读取会话的路由按 Next 16 约定声明为可阻塞（见 bundled docs: instant-navigation）。
export const instant = false;

// v1 落地页：已登录进工作区占位（目标/倒计时/推荐随 goals epic 落地），未登录去登录页（FR-1）。
export default async function RootPage() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) redirect("/login");

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f6f7fb] px-6">
      <div className="w-full max-w-md rounded-2xl border border-[#e2e8f0] bg-white p-8 text-center shadow-sm">
        <div className="mb-2 text-4xl">🏆</div>
        <h1 className="text-xl font-extrabold text-[#1e293b]">
          歡迎，{session.user.name}
        </h1>
        <p className="mt-2 text-sm text-[#64748b]">
          學習本、題庫、練習與列印將隨各功能 epic 陸續上線。
        </p>
        <p className="mt-1 text-xs text-[#94a3b8]">
          架構底座已就位：AD-1..11（見 architecture spine）
        </p>
      </div>
    </main>
  );
}
