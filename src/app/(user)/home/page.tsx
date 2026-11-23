import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { listTags } from "@/features/bank";
import { GoalHero, GoalManager } from "@/features/goals/components";
import {
  getRecentGoal,
  listGoals,
  ruleCandidates,
  type RuleReco,
} from "@/features/goals";

import { auth } from "@/lib/auth";

// 會話讀取頁按本倉現行約定聲明為可阻塞（見 src/app/page.tsx 同款註記）。
export const instant = false;

/** 推薦候選卡（ticket 03 / AD-12 前半）：考點 chip + basis 一行 + 入本佔位按鈕。 */
function RecoCard({
  stem,
  grade,
  matchedTopics,
  basis,
}: {
  stem: string;
  grade: string | null;
  matchedTopics: string[];
  basis: string;
}) {
  const stemLine =
    stem.length > 64 ? `${stem.replace("\n", " ").slice(0, 64)}…` : stem.replace("\n", " ");

  return (
    <li className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm">
      <p className="font-semibold text-[#1e293b]">{stemLine}</p>
      <p className="mt-2 flex flex-wrap gap-1.5">
        {grade && (
          <span className="inline-block rounded-full bg-[#f1f5f9] px-2.5 py-0.5 text-xs font-medium text-[#475569]">
            {grade}
          </span>
        )}
        {matchedTopics.map((t) => (
          <span
            key={t}
            className="inline-block rounded-full bg-[#eef2ff] px-2.5 py-0.5 text-xs font-medium text-[#4f46e5]"
          >
            {t}
          </span>
        ))}
      </p>
      <p className="mt-2 text-xs text-[#64748b]">{basis}</p>
      <button
        type="button"
        disabled
        title="學習本功能即將上線"
        aria-label="加入學習本（學習本功能即將上線）"
        className="mt-3 rounded-lg bg-[#4f46e5] px-3 py-1.5 text-xs font-semibold text-white opacity-50"
      >
        加入學習本
      </button>
    </li>
  );
}

/** 推薦區（spec B6/B7）：未設年級 → 引導；否則「規則推薦」候選卡列表。 */
function RecoSection({ reco }: { reco: RuleReco }) {
  if (reco.status === "no-grade") {
    return (
      <section className="mt-8 rounded-2xl border border-dashed border-[#cbd5e1] bg-white/60 p-6 text-center">
        <p className="font-bold text-[#334155]">先去設定年級</p>
        <p className="mt-1 text-sm text-[#94a3b8]">
          設定年級後，這裡會按年級與考試考點推薦練習題（未設年級不推薦）。
        </p>
        <Link
          href="/settings"
          className="mt-3 inline-block rounded-lg bg-[#4f46e5] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#4338ca]"
        >
          前往設定
        </Link>
      </section>
    );
  }

  return (
    <section className="mt-8">
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-extrabold text-[#1e293b]">為你推薦</h2>
        <span className="rounded-full bg-[#f1f5f9] px-2.5 py-0.5 text-xs font-medium text-[#475569]">
          規則推薦
        </span>
      </div>
      <p className="mt-1 text-xs text-[#94a3b8]">
        依年級與最近目標考點的規則預篩；AI 重排與推薦理由將隨智能推薦 epic 上線。
      </p>
      {reco.candidates.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-[#e2e8f0] bg-white p-5 text-center text-sm text-[#64748b] shadow-sm">
          題庫暫無符合年級／考點的題目。
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {reco.candidates.map((c) => (
            <RecoCard
              key={c.questionId}
              stem={c.stem}
              grade={c.grade}
              matchedTopics={c.matchedTopics}
              basis={c.basis}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

/**
 * 首頁（ticket 02/03 / spec B7）：目標 hero（最近目標倒計時 + 次近 chip）
 * + 目標管理 + 推薦區（本 epic 讀規則候選；快照歸 epic 05）+ 學習本進度佔位。
 * 跨 feature 數據在路由層組合（AD-11）：goals / bank / settings 分別取數。
 */
export default async function HomePage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const userId = session.user.id;
  const [recent, goals, tags, reco] = await Promise.all([
    getRecentGoal(userId),
    listGoals(userId),
    listTags(userId),
    ruleCandidates(userId),
  ]);

  // 次近目標：除去 hero 那個之後、按日期最近的一個（goals 已按日期升序）。
  const rest = recent ? goals.filter((g) => g.id !== recent.id) : goals;
  const next = rest[0] ?? null;

  // bank.listTags 返回完整 TagRecord（Lane A 真實契約）；目標管理器只需名稱。
  const tagNames = tags.map((t) => t.name);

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

      <RecoSection reco={reco} />

      <GoalManager goals={goals} tags={tagNames} />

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
