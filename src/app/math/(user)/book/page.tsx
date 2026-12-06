import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";

import QuestionMarkdown from "@/components/question-markdown";
import {
  getQuestionForUser,
  listTags,
  type BankQuestionDetail,
} from "@/features/bank";
import { getThread, type ChatMessageView } from "@/features/agent";
import { AgentDock } from "@/features/agent/components/agent-dock";
import {
  getBookQuestions,
  getOrCreateDefaultBook,
  type BookQuestionListItem,
} from "@/features/book";
import { LightsRow, RemoveFromBookButton } from "@/features/book/components";
import { ManualEntryDialog } from "@/features/book/manual-entry-dialog";
import { QuickPrintButton } from "@/features/print/components";
import { getLightsWindow, getMasteryThreshold } from "@/features/settings";
import {
  curateStudyBook,
  type CurateStudyBookAction,
} from "@/features/transitions";

import { AppShell } from "@/app/_components/app-shell";
import { auth } from "@/features/auth";
import { signedInUserOf } from "@/features/auth/session";
import { publicUrl } from "@/lib/storage";

import {
  BookPrintBatchProvider,
  BookPrintCheckbox,
  BookPrintPanelButton,
} from "./batch-print";

// 讀會話與數據的頁面宣告為可阻塞（同 /math/bank、/math 約定）。
export const instant = false;

// 分頁標題：本頁的名字套上根佈局的模板（phase 7 issue 04）。
export const metadata: Metadata = { title: "學習本" };

/** 篩選口徑（URL searchParams：?filter=，可分享、刷新穩定）。 */
type BookFilter = "all" | "unmastered" | "mastered";

const FILTERS: { key: BookFilter; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "unmastered", label: "未掌握" },
  { key: "mastered", label: "已消滅" },
];

function parseFilter(value: string | string[] | undefined): BookFilter {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw === "unmastered" || raw === "mastered" ? raw : "all";
}

/**
 * 學習本主戰場（FR-10..15 / NFR-1 旗艦頁 / ticket 02+03 / spec B6..B10）。
 * 路由殼只做組裝（AD-11）：本 feature 列表（紅綠燈/掌握已由 book queries
 * 經 practice 唯一推導組裝，spec B5）+ 題目內容（bank.getQuestionForUser）
 * + 標籤選項（bank.listTags，手錄彈窗用）+ 閾值/窗口（settings）。
 * 佈局：≥1024px 三欄（左列表 / 中詳情 / 右 Agent 佔位，spec B10），
 * 窄屏降級單列；篩選與選題走 URL searchParams（?filter=&q=&new=——new 為
 * 手錄成功後的「新收錄」徽章標記）。
 */
export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{
    filter?: string | string[];
    q?: string | string[];
    new?: string | string[];
  }>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  const userId = session.user.id;

  const params = await searchParams;
  const filter = parseFilter(params.filter);
  const qParam = Array.isArray(params.q) ? params.q[0] : params.q;
  const newParam = Array.isArray(params.new) ? params.new[0] : params.new;

  // 首訪自動建默認本（spec B2；getOrCreateDefaultBook 不含 revalidate，
  // 渲染期調用安全）。
  const book = await getOrCreateDefaultBook(userId);
  const [items, allTags] = await Promise.all([
    getBookQuestions(userId, book.id),
    listTags(userId),
  ]);
  const gradeTags = allTags
    .filter((t) => t.kind === "grade")
    .map((t) => ({ id: t.id, name: t.name }));
  const topicTags = allTags
    .filter((t) => t.kind === "topic")
    .map((t) => ({ id: t.id, name: t.name }));

  const masteredCount = items.filter((i) => i.mastered).length;
  const progressPct =
    items.length === 0
      ? 0
      : Math.round((masteredCount / items.length) * 100);

  const visibleItems = items.filter((i) => {
    if (filter === "unmastered") return !i.mastered;
    if (filter === "mastered") return i.mastered;
    return true;
  });

  // 中欄詳情：選中條目的完整題目（bank 唯一讀口：公開或本人，AD-11）。
  const selected = qParam
    ? (items.find((i) => i.questionId === qParam) ?? null)
    : null;
  let detail: BankQuestionDetail | null = null;
  if (selected) {
    detail = await getQuestionForUser(userId, selected.questionId);
  }

  const threshold = await getMasteryThreshold(userId);
  const lightsWindow = await getLightsWindow(userId);

  // Agent 會話線（FR-16 / spec B1）：userId 謂詞內讀最近 50 條；對象鍵經
  // publicUrl 還原為展示 URL（AD-6）傳給客戶端視圖。
  const thread = await getThread(userId, book.id);
  const threadViews: ChatMessageView[] = thread.map((m) => ({
    id: m.id,
    role: m.role,
    contentMd: m.contentMd,
    imageUrls: m.imageKeys.map((key) => publicUrl(key)),
  }));

  return (
    <BookPrintBatchProvider>
    <AppShell title="學習本" user={signedInUserOf(session.user)} wide>
      <div className="mx-auto grid w-full max-w-none grid-cols-1 gap-6 lg:grid-cols-[320px_minmax(0,1fr)_260px]">
        {/* 左列：默認本標題 + 進度 + 篩選 + 題卡 */}
        <aside className="space-y-4">
          <section className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[#1e293b]">
                {book.name}
              </h2>
              <span className="text-xs font-semibold text-[#64748b]">
                {masteredCount} / {items.length} 已消滅
              </span>
            </div>
            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-400 transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-[#94a3b8]">
              連續 {threshold} 次答對即消滅；答錯歸零
            </p>

            {/* 篩選（URL searchParams） */}
            <div className="mt-4 flex gap-2">
              {FILTERS.map((f) => (
                <Link
                  key={f.key}
                  href={`/math/book?filter=${f.key}`}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    filter === f.key
                      ? "bg-[#4f46e5] text-white"
                      : "bg-[#f1f5f9] text-[#475569] hover:bg-[#e2e8f0]"
                  }`}
                >
                  {f.label}
                </Link>
              ))}
            </div>

            {/* 批量操作（spec B7 / FR-21）：列印練習已由 epic 07 激活（批量勾選
                → 底部浮條 / 本按鈕生成，ticket 03）。批量重練仍是佔位，其按鈕
                不再顯示：一個功能建成之前，屏幕上不放替它站位的控件（phase 7
                issue 05）。 */}
            <div className="mt-4">
              <BookPrintPanelButton />
            </div>

            {/* 手動錄入（FR-11 渠道② / ticket 03：提交走 importManual 唯一組合口） */}
            <div className="mt-2">
              <ManualEntryDialog
                bookId={book.id}
                gradeTags={gradeTags}
                topicTags={topicTags}
                onCurateBook={curateStudyBook}
              />
            </div>
          </section>

          {visibleItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#cbd5e1] bg-white/60 p-6 text-center text-sm text-[#64748b]">
              {items.length === 0 ? (
                <>
                  <p className="font-bold text-[#334155]">學習本還是空的</p>
                  <p className="mt-1">
                    從題庫導入，或點上方「手動錄入題目」加入第一題。
                  </p>
                  <Link
                    href="/math/bank"
                    className="mt-3 inline-block rounded-xl bg-[#4f46e5] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#4338ca]"
                  >
                    去題庫逛逛
                  </Link>
                </>
              ) : (
                <p>這個篩選下沒有題目。</p>
              )}
            </div>
          ) : (
            <ul className="space-y-3">
              {visibleItems.map((item) => (
                <BookCard
                  key={item.questionId}
                  bookId={book.id}
                  item={item}
                  selected={selected?.questionId === item.questionId}
                  filter={filter}
                  lightsWindow={lightsWindow}
                  isNew={item.questionId === newParam}
                  onCurateBook={curateStudyBook}
                />
              ))}
            </ul>
          )}
        </aside>

        {/* 中欄：題目詳情（QuestionMarkdown 唯一渲染，AD-7） */}
        <section className="min-w-0">
          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#cbd5e1] bg-white/60 p-10 text-center text-sm text-[#64748b]">
              從左側選一道題開始；紅綠燈與掌握進度會隨練習自動更新。
            </div>
          ) : !selected ? (
            <div className="rounded-2xl border border-dashed border-[#cbd5e1] bg-white/60 p-10 text-center text-sm text-[#64748b]">
              從左側選一道題查看題幹、答案與作答軌跡。
            </div>
          ) : !detail ? (
            <div className="rounded-2xl border border-[#e2e8f0] bg-white p-10 text-center text-sm text-[#64748b] shadow-sm">
              這道題已下架。移出後可以重新匯入。
            </div>
          ) : (
            <article className="rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-sm">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-extrabold text-[#1e293b]">
                  {detail.title}
                </h2>
                <RemoveFromBookButton
                  bookId={book.id}
                  questionId={detail.id}
                  onCurateBook={curateStudyBook}
                />
              </div>

              {detail.tags.length > 0 ? (
                <div className="mb-4 flex flex-wrap gap-1.5">
                  {detail.tags.map((tag) => (
                    <span
                      key={tag.id}
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                        tag.kind === "grade"
                          ? "bg-[#dbeafe] text-[#1e40af]"
                          : "bg-[#f1f5f9] text-[#475569]"
                      }`}
                    >
                      {tag.name}
                    </span>
                  ))}
                </div>
              ) : null}

              {/* 題幹（AD-7：全站唯一渲染組件 QuestionMarkdown） */}
              <QuestionMarkdown markdown={detail.bodyMd} />

              {/* 答案/解析 details 折疊 + 先獨立完成提示（spec B6 / FR-12） */}
              <details className="mt-6 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4">
                <summary className="cursor-pointer text-sm font-bold text-[#1e293b]">
                  答案與解析
                  <span className="ml-2 text-xs font-medium text-[#94a3b8]">
                    建議先獨立完成再看
                  </span>
                </summary>
                <div className="mt-4 border-t border-[#f1f5f9] pt-4">
                  <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#94a3b8]">
                    答案
                  </p>
                  <QuestionMarkdown markdown={detail.answerMd} />
                  {detail.analysisMd ? (
                    <>
                      <p className="mb-2 mt-4 text-xs font-bold uppercase tracking-wide text-[#94a3b8]">
                        解析
                      </p>
                      <QuestionMarkdown markdown={detail.analysisMd} />
                    </>
                  ) : null}
                </div>
              </details>

              {/* 作答軌跡與 streak/threshold 進度（spec B6 / FR-13/14） */}
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#e2e8f0] bg-white p-4">
                  <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#94a3b8]">
                    最近作答
                  </p>
                  <LightsRow
                    lights={selected.lights}
                    window={lightsWindow}
                  />
                  <p className="mt-2 text-xs text-[#94a3b8]">
                    最近 {lightsWindow} 次（含變式，新→舊）
                  </p>
                </div>
                <div className="rounded-xl border border-[#e2e8f0] bg-white p-4">
                  <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#94a3b8]">
                    連對進度
                  </p>
                  {selected.mastered ? (
                    <p className="text-sm font-extrabold text-[#166534]">
                      已消滅
                    </p>
                  ) : (
                    <>
                      <div className="mb-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-emerald-400 transition-all"
                          style={{
                            width: `${Math.min(
                              100,
                              (selected.streak / threshold) * 100,
                            )}%`,
                          }}
                        />
                      </div>
                      <p className="text-sm font-semibold text-[#1e293b]">
                        {selected.streak} / {threshold}
                      </p>
                    </>
                  )}
                </div>
              </div>

              {/* 紙上為主（phase 11 epic 1 issue 02；owner 2026-12-05）：「列印這一題」是
                  主動作；⚡ 單題死磕 → practice 路由（FR-21；掌握狀態機仍在 practice）
                  降為屏幕練習的次要連結。 */}
              <div className="mt-6 space-y-3">
                <QuickPrintButton
                  questionId={detail.id}
                  label="🖨️ 列印這一題"
                  primary
                />
                <Link
                  href={`/math/practice/${detail.id}`}
                  className="block rounded-xl border border-[#e2e8f0] bg-white py-3 text-center text-sm font-semibold text-[#4f46e5] transition hover:border-[#4f46e5]"
                >
                  想在屏幕上練？⚡ 單題死磕（AI 變式題）
                </Link>
              </div>
            </article>
          )}
        </section>

        {/* 右欄：學習助理聊天窗（FR-16 / spec B8 / epic 06 票 04）——
            桌面常駐右欄，窄屏抽屜 + 懸浮按鈕（NFR-1 降級，AgentDock 內切換）。
            上下文感知：當前選中題 questionId 隨選隨傳（spec B4 / AD-11 組合
            歸路由層，agent 只收 props）。 */}
        <AgentDock
          bookId={book.id}
          questionId={selected?.questionId}
          initialMessages={threadViews}
          gradeTags={gradeTags}
          topicTags={topicTags}
          onCurateBook={curateStudyBook}
        />
      </div>
    </AppShell>
    </BookPrintBatchProvider>
  );
}

/** 左列題卡（FR-13/14）：勾選佔位 + 標題/標籤/紅綠燈/徽章/移出；isNew 為手錄後「新收錄」標記。 */
function BookCard({
  bookId,
  item,
  selected,
  filter,
  lightsWindow,
  isNew = false,
  onCurateBook,
}: {
  bookId: string;
  item: BookQuestionListItem;
  selected: boolean;
  filter: BookFilter;
  lightsWindow: number;
  isNew?: boolean;
  onCurateBook: CurateStudyBookAction;
}) {
  return (
    <li
      className={`rounded-2xl border bg-white p-4 shadow-sm transition ${
        selected
          ? "border-[#4f46e5] ring-1 ring-[#4f46e5]"
          : "border-[#e2e8f0]"
      }`}
    >
      <div className="flex items-start gap-2">
        {/* 批量勾選（spec B7 / FR-29 入口①：epic 07 ticket 03 激活——
            勾選態在路由層 batch-print 客戶端組件） */}
        <BookPrintCheckbox questionId={item.questionId} disabled={!item.available} />
        <Link
          href={`/math/book?filter=${filter}&q=${item.questionId}`}
          className="min-w-0 flex-1"
        >
          <h3
            className={`truncate text-sm font-bold ${
              item.available ? "text-[#1e293b]" : "text-[#94a3b8]"
            }`}
          >
            {item.title}
            {isNew ? (
              <span className="ml-2 inline-flex items-center rounded-full bg-[#fef3c7] px-2 py-0.5 text-xs font-semibold text-[#92400e] align-middle">
                新收錄
              </span>
            ) : null}
          </h3>
          {item.tags.length > 0 ? (
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {item.tags.map((tag) => (
                <span
                  key={tag.id}
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                    tag.kind === "grade"
                      ? "bg-[#dbeafe] text-[#1e40af]"
                      : "bg-[#f1f5f9] text-[#475569]"
                  }`}
                >
                  {tag.name}
                </span>
              ))}
            </div>
          ) : null}
          <div className="mt-2.5 flex items-center gap-2">
            <LightsRow lights={item.lights} window={lightsWindow} />
            {item.mastered ? (
              <span className="inline-flex items-center rounded-full bg-[#dcfce7] px-2 py-0.5 text-xs font-semibold text-[#166534]">
                已消滅
              </span>
            ) : null}
          </div>
        </Link>
        {item.available ? (
          <RemoveFromBookButton
            bookId={bookId}
            questionId={item.questionId}
            onCurateBook={onCurateBook}
          />
        ) : null}
      </div>
    </li>
  );
}
