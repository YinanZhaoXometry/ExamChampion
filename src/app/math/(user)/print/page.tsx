import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";

import { getBookQuestions, getOrCreateDefaultBook } from "@/features/book";
import { listSessions } from "@/features/print";
import { PrintQuestionPicker } from "@/features/print/components";

import { auth } from "@/features/auth";

// 讀會話與數據的頁面宣告為可阻塞（同 /book、/bank 約定）。
export const instant = false;

/**
 * /print 列表頁（FR-29/31 / spec B6 / ticket 02+03）：選題器（入口③，
 * book 默認本為清單、「全選未掌握」快選——print→book 單向邊經路由層，
 * AD-11）+ 進行中的列印練習會話卡（標題/日期/題數/已批改 n/total/狀態
 * badge）→ 進入詳情。
 */
export default async function PrintPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  const userId = session.user.id;

  const sessions = await listSessions(userId);

  // 選題器清單：默認本（首訪自動建，spec book B2）；mastered 由 practice
  // 唯一推導（book queries 內部消費，AD-8）。
  const book = await getOrCreateDefaultBook(userId);
  const bookItems = await getBookQuestions(userId, book.id);
  const pickerItems = bookItems.map((i) => ({
    questionId: i.questionId,
    title: i.title,
    mastered: i.mastered,
    available: i.available,
  }));

  return (
    <div className="min-h-screen bg-[#f6f7fb]">
      <header className="border-b border-[#e2e8f0] bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <h1 className="text-lg font-extrabold text-[#1e293b]">列印練習</h1>
          <Link
            href="/math"
            className="text-sm text-[#64748b] transition-colors hover:text-[#1e293b]"
          >
            返回首頁
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-6 py-8">
        <p className="text-sm text-[#64748b]">
          把練習搬到紙上：列印訂正單，孩子作答後回來批改，結果照樣計入紅綠燈與掌握判定。
        </p>

        {/* 選題器（FR-29 入口③ / ticket 03）：含「全選未掌握」快選 */}
        <PrintQuestionPicker items={pickerItems} />

        {sessions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#cbd5e1] bg-white/60 p-10 text-center text-sm text-[#64748b]">
            <p className="font-bold text-[#334155]">還沒有列印練習</p>
            <p className="mt-1">
              在上方選題器勾選生成，或從學習本批量勾選、題庫單題列印。
            </p>
            <Link
              href="/math/book"
              className="mt-3 inline-block rounded-lg bg-[#4f46e5] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#4338ca]"
            >
              去學習本勾選
            </Link>
          </div>
        ) : (
          <ul className="space-y-3">
            {sessions.map((s) => {
              const done =
                s.status === "done" || (s.total > 0 && s.graded >= s.total);
              return (
                <li key={s.id}>
                  <Link
                    href={`/math/print/${s.id}`}
                    className="block rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm transition hover:border-[#4f46e5]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-base font-extrabold text-[#1e293b]">
                        {s.title}
                      </h2>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          done
                            ? "bg-[#dcfce7] text-[#166534]"
                            : "bg-[#fef9c3] text-[#854d0e]"
                        }`}
                      >
                        {done ? "✓ 已完成" : "進行中"}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#64748b]">
                      <span>日期：{s.sessionDate}</span>
                      <span>{s.total} 題</span>
                      <span>
                        已批改 {s.graded} / {s.total}
                      </span>
                    </div>
                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-emerald-400 transition-all"
                        style={{
                          width: `${
                            s.total === 0
                              ? 0
                              : Math.round((s.graded / s.total) * 100)
                          }%`,
                        }}
                      />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}
