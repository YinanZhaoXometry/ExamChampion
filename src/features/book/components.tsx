"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

/**
 * book 客戶端按鈕（AD-1 / AD-11）：
 * 學習本成員變更屬 Learning Transition（影響推薦快照層級與點擊埋點），
 * 動作由路由層注入 `transitions.curateStudyBook`（保持 AD-11 單向無環）。
 */

/** 加燈一格（FR-13 展示）：G=綠 / R=紅 / 未作答=灰，新→舊。 */
export function LightsRow({
  lights,
  window: size,
}: {
  lights: ("G" | "R")[];
  window: number;
}) {
  const cells = Array.from({ length: size }, (_, i) => lights[i]);
  return (
    <div className="flex items-center gap-1" aria-label="紅綠燈">
      {cells.map((light, i) => (
        <span
          key={i}
          title={light === undefined ? "未作答" : light === "G" ? "對" : "錯"}
          className={`h-3.5 w-3.5 rounded-full border ${
            light === "G"
              ? "border-emerald-500 bg-emerald-400"
              : light === "R"
                ? "border-rose-500 bg-rose-400"
                : "border-slate-200 bg-slate-100"
          }`}
        />
      ))}
    </div>
  );
}

/**
 * 「＋匯入學習本 / 加入學習本」（FR-33 / spec B8）：經路由層注入的
 * `curateStudyBook` 冪等導入默認本；首頁推薦卡傳 `fromRecommendation` 在同一
 * 往返內落點擊埋點與快照重算，無需第二次網絡請求。
 */
export function AddToBookButton({
  questionId,
  label = "＋匯入學習本",
  fromRecommendation,
  onCurateBook,
}: {
  questionId: string;
  label?: string;
  fromRecommendation?: boolean;
  onCurateBook: (input: {
    op: "add";
    questionIds: string[];
    bookId?: string;
    fromRecommendation?: boolean;
  }) => Promise<
    | { ok: true; bookId: string; added: number }
    | { ok: false; error: string }
  >;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [state, setState] = useState<"idle" | "done" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  const add = () => {
    startTransition(() => {
      void (async () => {
        setError(null);
        const result = await onCurateBook({
          op: "add",
          questionIds: [questionId],
          fromRecommendation,
        });
        if (result.ok) {
          setState("done");
          router.refresh();
        } else {
          setState("error");
          setError(result.error);
        }
      })();
    });
  };

  if (state === "done") {
    return (
      <span className="inline-flex items-center rounded-full bg-[#dcfce7] px-3 py-1 text-xs font-semibold text-[#166534]">
        ✓ 已加入
      </span>
    );
  }

  return (
    <span className="inline-flex flex-col items-end gap-0.5">
      <button
        type="button"
        onClick={add}
        disabled={pending}
        className="rounded-full bg-[#4f46e5] px-3 py-1 text-xs font-semibold text-white transition hover:bg-[#4338ca] disabled:opacity-50"
      >
        {pending ? "加入中…" : label}
      </button>
      {state === "error" && error ? (
        <span className="text-[10px] text-[#b91c1c]">{error}</span>
      ) : null}
    </span>
  );
}

/**
 * 「移出」（FR-15 / spec B4）：經 `curateStudyBook` 只刪 book_items 引用行，
 * 保留作答軌跡與掌握狀態，並在實際刪除時觸發推薦快照離線重算。
 */
export function RemoveFromBookButton({
  questionId,
  bookId,
  onCurateBook,
}: {
  questionId: string;
  bookId?: string;
  onCurateBook: (input: {
    op: "remove";
    questionId: string;
    bookId?: string;
  }) => Promise<
    | { ok: true; bookId: string; removed: boolean }
    | { ok: false; error: string }
  >;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const remove = () => {
    startTransition(() => {
      void (async () => {
        setError(null);
        const result = await onCurateBook({
          op: "remove",
          questionId,
          bookId,
        });
        if (result.ok) {
          router.refresh();
        } else {
          setError(result.error);
        }
      })();
    });
  };

  return (
    <span className="inline-flex flex-col items-end gap-0.5">
      <button
        type="button"
        onClick={remove}
        disabled={pending}
        title="移出學習本（作答軌跡保留）"
        className="rounded-full border border-[#e2e8f0] bg-white px-3 py-1 text-xs font-medium text-[#64748b] transition hover:border-[#b91c1c] hover:text-[#b91c1c] disabled:opacity-50"
      >
        {pending ? "移出中…" : "移出"}
      </button>
      {error ? <span className="text-[10px] text-[#b91c1c]">{error}</span> : null}
    </span>
  );
}
