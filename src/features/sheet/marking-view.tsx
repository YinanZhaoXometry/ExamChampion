"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { goToSignIn } from "@/features/auth/client";

import { SAVE_FAILED } from "./constants";

import { completeMarking } from "./actions";

const NOT_FOUND = "找不到這份練習記錄，請回批改列表";

export type MarkingItem = {
  id: string;
  text: string;
  pinyin: string;
  state: string;
};

/**
 * The marking view's interactive half (slice 01/02): tap rows the child got
 * wrong (danger-tinted 仍未會), untap freely, then ✅ 完成批改 with the
 * confirm. RULE-3 applies server-side; the rows re-render as final badges.
 */
export function MarkingView({
  sessionId,
  items,
  marked,
  markedAt,
}: {
  sessionId: string;
  items: MarkingItem[];
  marked: boolean;
  markedAt: string | null;
}) {
  const router = useRouter();
  const [tapped, setTapped] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ notKnown: number; known: number } | null>(null);
  const [pending, startTransition] = useTransition();

  function toggle(id: string) {
    setTapped((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function finish() {
    if (
      !window.confirm(
        `完成後其餘 ${items.length - tapped.size} 個將標記為已會，確定？`,
      )
    ) {
      return;
    }
    setError(null);
    startTransition(async () => {
      try {
        const result = await completeMarking({
          sessionId,
          tappedIds: [...tapped],
        });
        if (!result.ok) {
          if (result.reason === "unauthorized") goToSignIn();
          // Already marked (a second press, a reload): nothing moved; the
          // refresh shows the Sheet as marked.
          else if (result.reason === "already_marked") router.refresh();
          else setError(NOT_FOUND);
          return;
        }
        setDone({ notKnown: result.notKnown, known: result.known });
        router.refresh();
      } catch {
        setError(SAVE_FAILED);
      }
    });
  }

  if (marked) {
    return (
      <div>
        <ul className="space-y-3">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-sm"
            >
              <span className="text-sm font-bold text-[#1e293b]">{item.text}</span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  item.state === "known"
                    ? "bg-[#dcfce7] text-[#166534]"
                    : "bg-[#fef2f2] text-[#b91c1c]"
                }`}
              >
                {item.state === "known" ? "已會" : "未會"}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-center text-xs text-[#94a3b8]">
          {`已批改於 ${markedAt ?? "—"}。`}
          {/* 再印一張 (phase 11): the loop back to the picker, one click. */}
          <Link href="/print" className="ml-2 text-[#4f46e5]">
            再印一張
          </Link>
          <Link href="/list" className="ml-2 text-[#4f46e5]">
            返回字庫
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div>
      <ul className="space-y-3">
        {items.map((item) => {
          const isTapped = tapped.has(item.id);
          return (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={isTapped}
                onClick={() => toggle(item.id)}
                className={`w-full rounded-2xl border p-4 text-left ${
                  isTapped
                    ? "border-[#b91c1c] bg-[#fef2f2]"
                    : "border-[#e2e8f0] bg-white shadow-sm"
                }`}
              >
                <span
                  className={`text-sm font-bold ${
                    isTapped ? "text-[#b91c1c]" : "text-[#1e293b]"
                  }`}
                >
                  {item.text}
                </span>
                <span className="ml-3 text-xs text-[#64748b]">{item.pinyin}</span>
                {isTapped && (
                  <span className="ml-3 text-xs font-bold text-[#b91c1c]">仍未會</span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      <div className="sticky bottom-0 mt-4 border-t border-[#e2e8f0] bg-white/95 py-3">
        <div className="flex items-center justify-between gap-3">
          <p aria-live="polite" className="text-sm text-[#475569]">
            已標記未會 {tapped.size} 個
            {error && (
              <span className="ml-3 font-semibold text-[#b91c1c]">{error}</span>
            )}
          </p>
          <button
            type="button"
            onClick={finish}
            disabled={pending}
            className="rounded-xl bg-[#4f46e5] px-4 py-2 text-sm font-bold text-white hover:bg-[#4338ca] disabled:opacity-50"
          >
            {pending ? "批改中…" : "✅ 完成批改"}
          </button>
        </div>
      </div>
      {done && (
        <p className="mt-2 text-center text-xs text-[#166534]">
          批改完成：{done.notKnown} 個未會，{done.known} 個已會
        </p>
      )}
    </div>
  );
}
