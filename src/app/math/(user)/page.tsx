import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { after } from "next/server";
import { redirect } from "next/navigation";

import { getQuestionsByIds, listTags } from "@/features/bank";
import { getDefaultBook, getBookQuestions, isInBook } from "@/features/book";
import { createSession } from "@/features/print";
import { PrintLeadCard } from "@/features/print/lead-card";
import { pickForPrint } from "@/features/print/pick";
import { AddToBookButton } from "@/features/book/components";
import { GoalHero, GoalManager } from "@/features/goals/components";
import {
  appendRecoEvents,
  getRecentGoal,
  getRecommendations,
  listGoals,
  RECO_LIMIT,
  recomputeRecommendations,
  ruleCandidates,
  type RecoCandidate,
} from "@/features/goals";

import {
  curateStudyBook,
  updateGuidance,
  type CurateStudyBookAction,
} from "@/features/transitions";
import { AppShell } from "@/app/_components/app-shell";
import { auth } from "@/features/auth";
import { signedInUserOf } from "@/features/auth/session";

// 會話讀取頁按本倉現行約定聲明為可阻塞（見 src/app/page.tsx 同款註記）。
export const instant = false;

// 分頁標題：本頁的名字套上根佈局的模板（phase 7 issue 04）。
export const metadata: Metadata = { title: "數學" };

/** 推薦卡的渲染投影：快照行（rank/reason/basis）× 題目內容（路由層組合）。 */
type RecoCardData = {
  questionId: string;
  stem: string;
  grade: string | null;
  matchedTopics: string[];
  reason: string;
  basis: "ai" | "rule";
  inBook: boolean;
};

/** 規則候選 → 卡片投影（basis 恆 'rule'，reason 用規則命中文案）。 */
function ruleCard(c: RecoCandidate): Omit<RecoCardData, "inBook"> {
  return {
    questionId: c.questionId,
    stem: c.stem,
    grade: c.grade,
    matchedTopics: c.matchedTopics,
    reason: c.basis,
    basis: "rule",
  };
}

/**
 * 推薦候選卡（ticket 03 / epic 05 ticket 02）：basis 徽章（'ai'→「AI 推薦」
 * + 個性化理由行；'rule'→「規則推薦」）+ 考點 chip + 入本按鈕。「加入學習本」
 * 成功後附帶點擊埋點（B5：logRecoClickAction 經 onAdded 注入）。
 */
function RecoCard({
  card,
  onCurateBook,
}: {
  card: RecoCardData;
  onCurateBook: CurateStudyBookAction;
}) {
  const stemLine =
    card.stem.length > 64
      ? `${card.stem.replace("\n", " ").slice(0, 64)}…`
      : card.stem.replace("\n", " ");

  return (
    <li className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm">
      <p className="font-semibold text-[#1e293b]">{stemLine}</p>
      <p className="mt-2 flex flex-wrap gap-1.5">
        <span
          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            card.basis === "ai"
              ? "bg-[#eef2ff] text-[#4f46e5]"
              : "bg-[#f1f5f9] text-[#475569]"
          }`}
        >
          {card.basis === "ai" ? "AI 推薦" : "規則推薦"}
        </span>
        {card.grade && (
          <span className="inline-block rounded-full bg-[#f1f5f9] px-2.5 py-0.5 text-xs font-medium text-[#475569]">
            {card.grade}
          </span>
        )}
        {card.matchedTopics.map((t) => (
          <span
            key={t}
            className="inline-block rounded-full bg-[#eef2ff] px-2.5 py-0.5 text-xs font-medium text-[#4f46e5]"
          >
            {t}
          </span>
        ))}
      </p>
      <p className="mt-2 text-xs text-[#64748b]">{card.reason}</p>
      {card.inBook ? (
        <span className="mt-3 inline-flex items-center rounded-full bg-[#dcfce7] px-3 py-1 text-xs font-semibold text-[#166534]">
          ✓ 已在學習本
        </span>
      ) : (
        <div className="mt-3">
          <AddToBookButton
            questionId={card.questionId}
            label="加入學習本"
            fromRecommendation
            onCurateBook={onCurateBook}
          />
        </div>
      )}
    </li>
  );
}

/**
 * 推薦區（spec B5 / AD-12）：讀快照渲染，卡片標 basis；快照缺失 → 規則序
 * 渲染（推薦區永不空，重算由頁面 after() 觸發）；未設年級 → 引導。
 */
function RecoSection({
  cards,
  noGrade,
  onCurateBook,
}: {
  cards: RecoCardData[];
  noGrade: boolean;
  onCurateBook: CurateStudyBookAction;
}) {
  if (noGrade) {
    return (
      <section className="mt-8 rounded-2xl border border-dashed border-[#cbd5e1] bg-white/60 p-6 text-center">
        <p className="font-bold text-[#334155]">先去設定年級</p>
        <p className="mt-1 text-sm text-[#94a3b8]">
          設定年級後，這裡會按年級與考試考點推薦練習題（未設年級不推薦）。
        </p>
        <Link
          href="/math/settings"
          className="mt-3 inline-block rounded-xl bg-[#4f46e5] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#4338ca]"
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
      </div>
      <p className="mt-1 text-xs text-[#94a3b8]">
        依年級、最近目標考點與掌握狀態預篩；AI 會為你重排並寫下推薦理由。
      </p>
      {cards.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-[#e2e8f0] bg-white p-5 text-center text-sm text-[#64748b] shadow-sm">
          題庫暫無符合年級／考點的題目。
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {cards.map((card) => (
            <RecoCard
              key={card.questionId}
              card={card}
              onCurateBook={onCurateBook}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

/**
 * 首頁（ticket 02/03 / epic 05 ticket 02；頁面外殼自 phase 7 issue 03）：目標 hero + 目標管理 + 推薦區
 * （**只讀快照**，LLM 不在渲染路徑，AD-12）+ 學習本入口。跨 feature 數據在
 * 路由層組合（AD-11）：goals / bank / book 分別取數；快照缺失 → 規則序
 * 渲染 + after() 離線重算（B2 ③）；渲染後 after() 批量記 impression（B5）。
 */
export default async function HomePage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const userId = session.user.id;
  const [recent, goals, tags, rule, snapshot, bookItems] = await Promise.all([
    getRecentGoal(userId),
    listGoals(userId),
    listTags(userId),
    ruleCandidates(userId),
    getRecommendations(userId),
    // 列印練習主角卡的題（phase 11 epic 1）：只讀默認本——首頁不替用戶建本，
    // 沒有本 = 學習本空的。
    getDefaultBook(userId).then((book) =>
      book ? getBookQuestions(userId, book.id) : [],
    ),
  ]);

  // 快照渲染（rank 序）；行對應的題目已下架/消失時跳過該行（防禦——快照
  // 只靠觸發點重建）。快照缺失且已設年級 → 規則序渲染 + after() 重算。
  const noGrade = rule.status === "no-grade";
  const snapshotRows = snapshot.slice(0, RECO_LIMIT);
  let cards: Omit<RecoCardData, "inBook">[] = [];
  let recoStale = false;

  if (!noGrade && snapshotRows.length > 0) {
    const details = await getQuestionsByIds(
      userId,
      snapshotRows.map((row) => row.questionId),
    );
    const byId = new Map(details.map((d) => [d.id, d]));
    const goalTopics = recent?.goalTopics ?? [];
    cards = snapshotRows.flatMap((row) => {
      const d = byId.get(row.questionId);
      if (!d) return [];
      const gradeTag = d.tags.find((t) => t.kind === "grade");
      const matchedTopics = goalTopics.filter((t) =>
        d.tags.some((tag) => tag.kind === "topic" && tag.name === t),
      );
      return [
        {
          questionId: row.questionId,
          stem: d.title,
          grade: gradeTag?.name ?? null,
          matchedTopics,
          reason: row.reason,
          basis: row.basis,
        },
      ];
    });
    if (details.length < snapshotRows.length) {
      recoStale = true;
      if (cards.length === 0) {
        cards = rule.candidates.map(ruleCard);
      }
    }
  } else if (!noGrade) {
    recoStale = true;
    cards = rule.candidates.map(ruleCard);
  }

  // 推薦卡的「已在學習本」狀態（spec B8/B9）：book.isInBook 路由層組合。
  const inBookIds = await isInBook(
    userId,
    cards.map((c) => c.questionId),
  );
  const cardViews: RecoCardData[] = cards.map((c) => ({
    ...c,
    inBook: inBookIds.has(c.questionId),
  }));

  // B5 埋點：渲染後批量記 impression（實際渲染出的卡；規則回退也記——
  // M3/C2 對比 AI 重排 vs 規則序的評估基線，AD-12）。
  const renderedIds = cardViews.map((c) => c.questionId);
  if (renderedIds.length > 0) {
    after(async () => {
      try {
        await appendRecoEvents(userId, renderedIds, "impression");
      } catch (err) {
        console.error("[reco] impression telemetry failed:", err);
      }
    });
  }
  // B2 ③：快照缺失或部分題目已下架 → after() 內離線重算。
  if (recoStale) {
    after(async () => {
      try {
        await recomputeRecommendations(userId);
      } catch (err) {
        console.error("[reco] lazy snapshot recompute failed:", err);
      }
    });
  }

  // 次近目標：除去 hero 那個之後、按日期最近的一個（goals 已按日期升序）。
  const rest = recent ? goals.filter((g) => g.id !== recent.id) : goals;
  const next = rest[0] ?? null;

  // bank.listTags 返回完整 TagRecord（Lane A 真實契約）；目標管理器只需名稱。
  const tagNames = tags.map((t) => t.name);

  return (
    <AppShell title="數學" user={signedInUserOf(session.user)}>
      <div className="mx-auto max-w-4xl px-6 py-6">
        <GoalHero recent={recent} next={next} />

        {/* 列印練習主角卡（phase 11 epic 1 issue 01；owner 2026-12-05「紙上为主」）：
            紙上路線是主幹，排在推薦區前；題由 pickForPrint 挑，createSession 由
            路由層注入（AD-11，同 curateStudyBook）。 */}
        <PrintLeadCard
          bookCount={bookItems.length}
          questionIds={pickForPrint(bookItems).map((item) => item.questionId)}
          onCreate={createSession}
        />

        <RecoSection
          cards={cardViews}
          noGrade={noGrade}
          onCurateBook={curateStudyBook}
        />

        <GoalManager
          goals={goals}
          tags={tagNames}
          onUpdateGuidance={updateGuidance}
        />

        {/* 學習本入口（spec B8 / ticket 02：學習本 epic 落地，佔位換真入口） */}
        <section className="mt-8 flex items-center justify-between rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-sm">
          <div>
            <p className="font-bold text-[#334155]">學習本</p>
            <p className="mt-1 text-sm text-[#94a3b8]">
              收錄題目、紅綠燈軌跡與掌握進度都在這裡；每一題都能印到紙上練。
            </p>
          </div>
          <Link
            href="/math/book"
            className="rounded-xl bg-[#4f46e5] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#4338ca]"
          >
            打開學習本
          </Link>
        </section>
      </div>
    </AppShell>
  );
}
