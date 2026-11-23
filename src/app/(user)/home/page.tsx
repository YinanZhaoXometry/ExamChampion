import Link from "next/link";
import type { ReactNode } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { listTags } from "@/features/bank";
import { isInBook } from "@/features/book";
import { AddToBookButton } from "@/features/book/components";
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

/**
 * 推薦候選卡（ticket 03 / AD-12 前半）：考點 chip + basis 一行 + 入本按鈕
 * （spec B8：「加入學習本」接真——book.addToBook 由路由層注入的客戶端
 * 按鈕調用；已在學習本的題只顯示徽章，不再出按鈕）。
 */
function RecoCard({
  stem,
  grade,
  matchedTopics,
  basis,
  inBook,
  importButton,
}: {
  stem: string;
  grade: string | null;
  matchedTopics: string[];
  basis: string;
  inBook: boolean;
  importButton: ReactNode;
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
      {inBook ? (
        <span className="mt-3 inline-flex items-center rounded-full bg-[#dcfce7] px-3 py-1 text-xs font-semibold text-[#166534]">
          ✓ 已在學習本
        </span>
      ) : (
        <div className="mt-3">{importButton}</div>
      )}
    </li>
  );
}

/** 推薦區（spec B6/B7/B8）：未設年級 → 引導；否則「規則推薦」候選卡列表。 */
function RecoSection({
  reco,
  inBookIds,
}: {
  reco: RuleReco;
  inBookIds: ReadonlySet<string>;
}) {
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
              inBook={inBookIds.has(c.questionId)}
              importButton={
                <AddToBookButton
                  questionId={c.questionId}
                  label="加入學習本"
                />
              }
            />
          ))}
        </ul>
      )}
    </section>
  );
}

/**
 * 首頁（ticket 02/03 / spec B7/B8）：目標 hero（最近目標倒計時 + 次近 chip）
 * + 目標管理 + 推薦區（本 epic 讀規則候選；快照歸 epic 05）+ 學習本入口。
 * 跨 feature 數據在路由層組合（AD-11）：goals / bank / book 分別取數；
 * 推薦卡「加入學習本」以 book 客戶端按鈕接真 addToBook（spec B8）。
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

  // 推薦卡的「已在學習本」狀態（spec B8/B9）：book.isInBook 路由層組合。
  const recoQuestionIds =
    reco.status === "ok" ? reco.candidates.map((c) => c.questionId) : [];
  const inBookIds = await isInBook(userId, recoQuestionIds);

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
        <nav className="flex items-center gap-4 text-sm font-semibold">
          <Link href="/book" className="text-[#4f46e5] hover:underline">
            學習本
          </Link>
          <Link href="/settings" className="text-[#4f46e5] hover:underline">
            設定
          </Link>
        </nav>
      </header>

      <GoalHero recent={recent} next={next} />

      <RecoSection reco={reco} inBookIds={inBookIds} />

      <GoalManager goals={goals} tags={tagNames} />

      {/* 學習本入口（spec B8 / ticket 02：學習本 epic 落地，佔位換真入口） */}
      <section className="mt-8 flex items-center justify-between rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-sm">
        <div>
          <p className="font-bold text-[#334155]">學習本</p>
          <p className="mt-1 text-sm text-[#94a3b8]">
            收錄題目、紅綠燈軌跡與掌握進度都在這裡。
          </p>
        </div>
        <Link
          href="/book"
          className="rounded-lg bg-[#4f46e5] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#4338ca]"
        >
          打開學習本
        </Link>
      </section>
    </main>
  );
}
