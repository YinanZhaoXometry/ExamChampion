"use client";

import { Check, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { goToSignIn } from "@/features/auth/client";
import { cn } from "@/lib/utils";

import { completeMarking } from "./actions";
import { SAVE_FAILED } from "./constants";

const NOT_FOUND = "找不到這份練習記錄，請回批改列表";

export type MarkingItem = {
  id: string;
  text: string;
  pinyin: string;
  state: string;
};

/**
 * The words of a Sheet as tiles, several to a row (phase 12 epic 2 issue 01;
 * the owner, 2026-12-06: 「批改里面的字现在一个字一行太占位置，可以调整成多个
 * 字一行，但是需要方便鼠标点击」): the word in bold over its pinyin, in a grid
 * that fills the row — 150px at the least, so a tile is a wide target. The
 * word's state is a small tag on the tile's top-right corner: it takes no
 * room inside, so a tile keeps its size when it is tapped.
 */
const TILES = "grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3";

/** The mark before the word: a tick that fills, or a cross — never the colour alone. */
function MarkIcon({
  children,
  tone,
}: {
  children: React.ReactNode;
  tone: "known" | "notKnown" | "none";
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex h-6 w-6 flex-none items-center justify-center rounded-full border-2",
        tone === "notKnown" && "border-[#b91c1c] bg-[#b91c1c] text-white",
        tone === "known" && "border-[#166534] bg-[#166534] text-white",
        tone === "none" && "border-[#cbd5e1] bg-white",
      )}
    >
      {children}
    </span>
  );
}

/** The word's state, a tag on the tile's top-right corner (never the colour alone). */
function StateTag({
  tone,
  children,
}: {
  tone: "known" | "notKnown";
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "absolute -top-2 right-2 flex-none rounded-full px-1.5 text-[10px] font-bold leading-4 text-white",
        tone === "notKnown" ? "bg-[#b91c1c]" : "bg-[#166534]",
      )}
    >
      {children}
    </span>
  );
}

/**
 * The marking view's interactive half (slice 01/02): tap the words the child
 * got wrong (red, ticked, 仍未會), untap freely, then ✅ 完成批改 with the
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
        {/* pt-2: the first row's tags stand above their tiles. */}
        <ul className={cn(TILES, "pt-2")}>
          {items.map((item) => {
            const known = item.state === "known";
            return (
              <li
                key={item.id}
                className={cn(
                  "relative flex min-h-16 items-center gap-3 rounded-2xl border-2 px-3.5 py-3",
                  known ? "border-[#166534]/40 bg-[#f0fdf4]" : "border-[#b91c1c] bg-[#fef2f2]",
                )}
              >
                <StateTag tone={known ? "known" : "notKnown"}>{known ? "已會" : "未會"}</StateTag>
                <MarkIcon tone={known ? "known" : "notKnown"}>
                  {known ? (
                    <Check className="h-4 w-4" strokeWidth={3} />
                  ) : (
                    <X className="h-4 w-4" strokeWidth={3} />
                  )}
                </MarkIcon>
                <span className="min-w-0 flex-1">
                  <span className="block break-all text-base font-bold leading-tight text-[#1e293b]">
                    {item.text}
                  </span>
                  {item.pinyin !== "" && (
                    <span className="mt-0.5 block truncate text-xs text-[#64748b]">
                      {item.pinyin}
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-center text-xs text-[#94a3b8]">
          {`已批改於 ${markedAt ?? "—"}。`}
          {/* 再印一張 (phase 11): the loop back to the picker; 重印這張 (phase 12
              epic 2 issue 03): the Sheet itself, to look at and print again. */}
          <Link href="/print" className="ml-2 text-[#4f46e5]">
            再印一張
          </Link>
          <Link href={`/print/${sessionId}`} className="ml-2 text-[#4f46e5]">
            重印這張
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
      <p className="mb-3 text-sm text-[#64748b]">
        點一下孩子寫錯的生字詞，再按「完成批改」；沒點的會標記為已會。
      </p>
      <ul className={TILES}>
        {items.map((item) => {
          const isTapped = tapped.has(item.id);
          return (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={isTapped}
                onClick={() => toggle(item.id)}
                className={cn(
                  "relative flex min-h-16 w-full items-center gap-3 rounded-2xl border-2 px-3.5 py-3 text-left transition-colors",
                  isTapped
                    ? "border-[#b91c1c] bg-[#fef2f2]"
                    : "border-[#e2e8f0] bg-white shadow-sm hover:border-[#4f46e5] active:bg-[#eef2ff]",
                )}
              >
                {isTapped && <StateTag tone="notKnown">仍未會</StateTag>}
                <MarkIcon tone={isTapped ? "notKnown" : "none"}>
                  {isTapped && <Check className="h-4 w-4" strokeWidth={3} />}
                </MarkIcon>
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "block break-all text-base font-bold leading-tight",
                      isTapped ? "text-[#b91c1c]" : "text-[#1e293b]",
                    )}
                  >
                    {item.text}
                  </span>
                  {item.pinyin !== "" && (
                    <span className="mt-0.5 block truncate text-xs text-[#64748b]">
                      {item.pinyin}
                    </span>
                  )}
                </span>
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
