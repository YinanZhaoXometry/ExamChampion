"use client";

import { useState, useTransition } from "react";

import { setVote } from "../actions/set-vote";
import type { VoteValue } from "../vote";

/**
 * 頂/踩投票按鈕對（FR-35/36 / epic-08 spec B6）：一人一票、可改（再點同向
 * 即取消，value=0）。myVote 高亮 + 本地即時計數（setVote 回傳後按差量推導，
 * Action 內 revalidatePath("/math/bank") 收斂服務端真值）；official 題無投票——
 * 顯示「官方維護」標記（服務端亦拒絕，見 vote.ts applyVote 邊界）。
 * 客戶端直接 import actions/set-vote（不經 barrel——會帶入 db）。
 */
export function VoteButtons({
  questionId,
  origin,
  upCount,
  downCount,
  myVote,
}: {
  questionId: string;
  origin: "official" | "community" | "ai";
  upCount: number;
  downCount: number;
  myVote: VoteValue;
}) {
  const [vote, setLocalVote] = useState<VoteValue>(myVote);
  const [counts, setCounts] = useState({ up: upCount, down: downCount });
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (origin === "official") {
    return (
      <span className="inline-flex items-center gap-2 text-xs text-[#64748b]">
        <span>
          👍 {counts.up}　👎 {counts.down}
        </span>
        <span className="inline-flex items-center rounded-full bg-[#fef3c7] px-2 py-0.5 font-medium text-[#92400e]">
          官方維護
        </span>
      </span>
    );
  }

  const cast = (value: Exclude<VoteValue, 0>) => {
    if (pending) return;
    const prev = vote;
    const next: VoteValue = prev === value ? 0 : value;
    startTransition(() => {
      void (async () => {
        setError(null);
        const result = await setVote({ questionId, value: next });
        if (!result.ok) {
          setError(result.error);
          return;
        }
        // 本地差量計數（服務端真值由 revalidatePath 收斂）。
        setCounts((c) => ({
          up: c.up + (next === 1 ? 1 : 0) - (prev === 1 ? 1 : 0),
          down: c.down + (next === -1 ? 1 : 0) - (prev === -1 ? 1 : 0),
        }));
        setLocalVote(result.myVote);
      })();
    });
  };

  const base =
    "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold transition disabled:opacity-50";
  const on = "border-[#4f46e5] bg-[#4f46e5] text-white";
  const off =
    "border-[#e2e8f0] bg-white text-[#64748b] hover:border-[#4f46e5] hover:text-[#4f46e5]";

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => cast(1)}
        disabled={pending}
        aria-pressed={vote === 1}
        aria-label="頂"
        className={`${base} ${vote === 1 ? on : off}`}
      >
        👍 {counts.up}
      </button>
      <button
        type="button"
        onClick={() => cast(-1)}
        disabled={pending}
        aria-pressed={vote === -1}
        aria-label="踩"
        className={`${base} ${vote === -1 ? on : off}`}
      >
        👎 {counts.down}
      </button>
      {error ? (
        <span className="text-xs font-semibold text-[#b91c1c]">{error}</span>
      ) : null}
    </span>
  );
}
