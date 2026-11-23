import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { listTags } from "@/features/bank";
import { GoalHero, GoalManager } from "@/features/goals/components";
import { getRecentGoal, listGoals } from "@/features/goals";

import { auth } from "@/lib/auth";

// 會話讀取頁按本倉現行約定聲明為可阻塞（見 src/app/page.tsx 同款註記）。
export const instant = false;

/**
 * 首頁（ticket 02 / spec B7）：目標 hero（最近目標倒計時 + 次近 chip）
 * + 目標管理 + 學習本進度佔位。推薦區隨 ticket 03 落地。
 * 跨 feature 數據在路由層組合（AD-11）：goals 查詢與 bank.listTags 分別取數。
 */
export default async function HomePage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const userId = session.user.id;
  const [recent, goals, tags] = await Promise.all([
    getRecentGoal(userId),
    listGoals(userId),
    listTags(userId),
  ]);

  // 次近目標：除去 hero 那個之後、按日期最近的一個（goals 已按日期升序）。
  const rest = recent ? goals.filter((g) => g.id !== recent.id) : goals;
  const next = rest[0] ?? null;

  return (
    <main className="mx-auto min-h-screen w-full max-w-2xl bg-[#f6f7fb] px-6 py-10">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-[#1e293b]">
          Math Champion
        </h1>
        <Link
          href="/settings"
          className="text-sm font-semibold text-[#4f46e5] hover:underline"
        >
          設定
        </Link>
      </header>

      <GoalHero recent={recent} next={next} />

      <GoalManager goals={goals} tags={tags} />

      {/* 學習本進度佔位（spec B7）：學習本 epic 落地後接入。 */}
      <section className="mt-8 rounded-2xl border border-dashed border-[#cbd5e1] bg-white/60 p-6 text-center">
        <p className="font-bold text-[#334155]">學習本進度</p>
        <p className="mt-1 text-sm text-[#94a3b8]">
          學習本與掌握進度將隨學習本 epic 上線。
        </p>
      </section>
    </main>
  );
}
