"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { addToBook, removeFromBook } from "./actions";

/**
 * book 客戶端按鈕（AD-1）：唯一的交互葉子是 Server Action 調用按鈕——
 * 列表/詳情渲染保持服務器組件（server-first）。跨 feature 調用點由路由層
 * 把本組件作 render slot 傳入 bank 列表 / 首頁推薦卡（AD-11：避免
 * bank⇄book 反向 import，動作歸 book、組合歸路由層）。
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
 * 「＋匯入學習本 / 加入學習本」（FR-33 / spec B8）：調 book.addToBook
 * 冪等導入默認本；成功後 router.refresh 讓徽章與列表重取。
 * onAdded（spec B5 / epic 05）：成功後的附帶動作（首頁推薦卡傳點擊埋點
 * server action）；其失敗不影響「已加入」結果展示。
 */
export function AddToBookButton({
  questionId,
  label = "＋匯入學習本",
  onAdded,
}: {
  questionId: string;
  label?: string;
  onAdded?: () => Promise<void> | void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [state, setState] = useState<"idle" | "done" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  const add = () => {
    startTransition(() => {
      void (async () => {
        setError(null);
        const result = await addToBook({ questionIds: [questionId] });
        if (result.ok) {
          setState("done");
          try {
            await onAdded?.();
          } catch {
            // 埋點等附帶動作失敗不影響加入結果（動作內部應自行吞錯）。
          }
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
        <span className="text-[10px] text-rose-600">{error}</span>
      ) : null}
    </span>
  );
}

/**
 * 「移出」（FR-15 / spec B4）：只調 book.removeFromBook 刪 book_items 引用行
 * ——作答軌跡與題目不受影響；成功後 router.refresh。
 */
export function RemoveFromBookButton({ questionId }: { questionId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const remove = () => {
    startTransition(() => {
      void (async () => {
        setError(null);
        const result = await removeFromBook({ questionId });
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
        className="rounded-full border border-[#e2e8f0] bg-white px-3 py-1 text-xs font-medium text-[#64748b] transition hover:border-rose-200 hover:text-rose-600 disabled:opacity-50"
      >
        {pending ? "移出中…" : "移出"}
      </button>
      {error ? <span className="text-[10px] text-rose-600">{error}</span> : null}
    </span>
  );
}
