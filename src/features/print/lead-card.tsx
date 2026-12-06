"use client";

import { useId, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { PRINT_LEAD_DEFAULT } from "./pick";
import type { CreateSessionResult } from "./actions";

/**
 * 首頁「列印練習」主角卡（phase 11 epic 1 issue 01；owner 2026-12-05
 * 「紙上为主」）：學習本的可列印題（pickForPrint，路由層取數）→ 選 5／10／
 * 全部 → createSession（路由層注入，AD-11）→ 跳詳情頁。學習本空 → 去題庫；
 * 沒有可列印的題 → 說一聲。題數不足 5 時不給選項，一鍵全印。
 */

export type PrintLeadAction = (input: {
  questionIds: string[];
}) => Promise<CreateSessionResult>;

/** 選單裡的固定題數選項；比可印題數多的選項不顯示。 */
const LEAD_SIZES = [5, 10] as const;

export function PrintLeadCard({
  bookCount,
  questionIds,
  onCreate,
}: {
  /** 學習本的條目總數（含已消滅／不可用），用來分辨兩種空狀態。 */
  bookCount: number;
  /** pickForPrint 的結果：可列印且未消滅，已排好序，≤ 100。 */
  questionIds: string[];
  onCreate: PrintLeadAction;
}) {
  const router = useRouter();
  const selectId = useId();
  const [count, setCount] = useState(PRINT_LEAD_DEFAULT);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const total = questionIds.length;
  const sizes = LEAD_SIZES.filter((n) => n < total);
  const printing = Math.min(count, total);

  const create = () => {
    if (pending || total === 0) return;
    setPending(true);
    setError(null);
    void (async () => {
      const result = await onCreate({
        questionIds: questionIds.slice(0, printing),
      });
      if (result.ok) {
        router.push(`/math/print/${result.sessionId}`);
      } else {
        setPending(false);
        setError(result.error);
      }
    })();
  };

  let summary: ReactNode;
  let action: ReactNode;
  if (bookCount === 0) {
    summary = "印出來讓孩子在紙上寫，寫完由你批改。學習本還是空的——先去題庫收錄題目，再回來列印。";
    action = (
      <Link
        href="/math/bank"
        className="mt-4 inline-block rounded-xl bg-[#4f46e5] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#4338ca]"
      >
        去題庫逛逛
      </Link>
    );
  } else if (total === 0) {
    // 有本、但沒有可列印的題：都消滅了，或題目已下架。
    summary = "學習本的題目都消滅了 🎉 想再練，去題庫找新題收錄進來。";
    action = (
      <Link
        href="/math/bank"
        className="mt-4 inline-block rounded-xl border border-[#4f46e5] bg-white px-4 py-2 text-xs font-semibold text-[#4f46e5] transition hover:bg-[#e0e7ff]"
      >
        去題庫逛逛
      </Link>
    );
  } else {
    summary = `印出來讓孩子在紙上寫，寫完由你批改。學習本還有 ${total} 題未掌握。`;
    action = (
      <div className="flex flex-wrap items-center gap-2">
        {sizes.length > 0 ? (
          <label
            htmlFor={selectId}
            className="flex items-center gap-1.5 text-xs font-medium text-[#4338ca]"
          >
            這次印
            <select
              id={selectId}
              value={printing}
              onChange={(e) => setCount(Number(e.target.value))}
              disabled={pending}
              className="rounded-xl border border-[#c7d2fe] bg-white px-3 py-2 text-xs font-semibold text-[#334155] transition hover:border-[#4f46e5] disabled:opacity-50"
            >
              {sizes.map((n) => (
                <option key={n} value={n}>
                  {n} 題
                </option>
              ))}
              <option value={total}>全部（{total} 題）</option>
            </select>
          </label>
        ) : null}
        <button
          type="button"
          onClick={create}
          disabled={pending}
          className="rounded-xl bg-[#4f46e5] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#4338ca] disabled:opacity-50"
        >
          {pending ? "生成中…" : `🖨️ 生成列印練習（${printing} 題）`}
        </button>
      </div>
    );
  }

  return (
    <section className="mt-8 rounded-2xl border border-[#c7d2fe] bg-[#eef2ff] p-6 shadow-sm">
      {/* flex-1：文字佔滿按鈕左邊的寬度（窄屏時按鈕折到下一行）。 */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold tracking-wide text-[#4f46e5]">紙上為主</p>
          <p className="mt-1 text-lg font-extrabold text-[#1e293b]">列印練習</p>
          <p className="mt-1 text-sm text-[#64748b]">{summary}</p>
        </div>
        <div>{action}</div>
      </div>
      {error ? (
        <p className="mt-3 text-xs font-semibold text-[#b91c1c]">{error}</p>
      ) : null}
    </section>
  );
}
