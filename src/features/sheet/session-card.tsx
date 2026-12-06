"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { goToSignIn } from "@/features/auth/client";
import { gradeLabel } from "@/features/list/constants";

import { deleteSheet } from "./actions";
import { KindChip } from "./components";
import { SAVE_FAILED, type SheetKind } from "./constants";

export type SessionCardData = {
  id: string;
  kind: SheetKind;
  status: "printed" | "marked";
  /** The Sheet's date, already in the screen's words (a Date does not cross to a client component). */
  createdAtLabel: string;
  count: number;
  /** The 年級 codes on the Sheet, joined with ・; empty when it has no item. */
  grades: string;
  /** The Sheet's words in print order, space-joined; empty when it has no item. */
  texts: string;
};

/** How many of a Sheet's words a card names before its 等. */
const WORDS_ON_CARD = 8;

/**
 * One card of the 批改 list (stage-1 slice 01; phase 12 epic 2 issues 02–03;
 * the owner, 2026-12-06: 「批改列表需要支持删除」 and 「批改页面也需要有个入口
 * 重新预览已经生成好的练习纸并重新打印」). The card was one link to the marking
 * view; it now has three: the marking view (去批改, or 檢視批改 once marked),
 * the Sheet's preview — which carries 列印, so the Sheet can be looked at and
 * printed again — and 刪除 behind a confirm.
 */
export function SessionCard({ session }: { session: SessionCardData }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const marked = session.status === "marked";
  const grades = session.grades
    .split("・")
    .filter(Boolean)
    .map((code) => gradeLabel(code))
    .join("・");
  // A card that can be deleted says which Sheet it is.
  const words = session.texts.split(" ").filter(Boolean);
  const wordsLabel =
    words.length > WORDS_ON_CARD
      ? `${words.slice(0, WORDS_ON_CARD).join(" ")} …`
      : words.join(" ");

  function remove() {
    if (
      !window.confirm(
        "刪除這份練習紙？練習紙和批改記錄都會刪除，無法復原；生字詞的已會／未會不會改變。",
      )
    ) {
      return;
    }
    setError(null);
    startTransition(async () => {
      try {
        const result = await deleteSheet({ sessionId: session.id });
        if (result.ok || result.reason === "not_found") {
          // Not found: already gone — the list without it is the same answer.
          router.refresh();
          return;
        }
        if (result.reason === "unauthorized") goToSignIn();
        else setError(SAVE_FAILED);
      } catch {
        setError(SAVE_FAILED);
      }
    });
  }

  return (
    <div className="rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-sm transition-colors hover:border-[#4f46e5]">
      <Link href={`/marking/${session.id}`} className="block">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <span className="text-sm font-bold text-[#1e293b]">{session.createdAtLabel}</span>
            <KindChip kind={session.kind} />
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
              marked ? "bg-[#dcfce7] text-[#166534]" : "bg-[#f1f5f9] text-[#475569]"
            }`}
          >
            {marked ? "已批改" : "待批改"}
          </span>
        </div>
        <p className="mt-1 flex items-center gap-2 text-xs text-[#64748b]">
          {grades !== "" && (
            <span className="rounded-full bg-[#dbeafe] px-2 py-0.5 font-bold text-[#1e40af]">
              {grades}
            </span>
          )}
          共 {session.count} 個生字詞
        </p>
        {wordsLabel !== "" && (
          <p className="mt-1 truncate text-xs text-[#94a3b8]" title={words.join(" ")}>
            {wordsLabel}
          </p>
        )}
      </Link>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#f1f5f9] pt-3 text-xs">
        <Link
          href={`/marking/${session.id}`}
          className="font-bold text-[#4f46e5] hover:text-[#4338ca]"
        >
          {marked ? "檢視批改" : "去批改"}
        </Link>
        <Link
          href={`/print/${session.id}`}
          className="font-bold text-[#4f46e5] hover:text-[#4338ca]"
        >
          預覽／重印練習紙
        </Link>
        <button
          type="button"
          onClick={remove}
          disabled={pending}
          className="ml-auto font-semibold text-[#b91c1c] hover:underline disabled:opacity-50"
        >
          {pending ? "刪除中…" : "刪除"}
        </button>
      </div>
      {error && <p className="mt-2 text-xs font-semibold text-[#b91c1c]">{error}</p>}
    </div>
  );
}
