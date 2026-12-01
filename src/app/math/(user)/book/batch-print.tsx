"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";

import { createPrintSessionAction } from "./actions";

/**
 * 學習本批量勾選 → 列印練習（ticket 03 / FR-29 入口① / spec B2）：路由層
 * 客戶端組件（app → print 單向邊，AD-11）——勾選態在路由層持有，book
 * feature 文件除激活既有 disabled 控件外不動。
 * - Provider：包住 /book 頁根節點；勾選 >0 時顯示底部浮條
 *   「🖨️ 生成列印練習」→ print.createSession(book 選題) → 跳 /print/[id]。
 * - BookPrintCheckbox：題卡左側激活的批量勾選框（epic 04 佔位）。
 * - BookPrintPanelButton：側欄「🖨️ 列印練習」激活（epic 04 佔位）——
 *   未勾選時禁用並提示，勾選後與浮條同一創建動作。
 */

type BookPrintBatchContextValue = {
  selected: ReadonlySet<string>;
  toggle: (questionId: string) => void;
  create: () => void;
  pending: boolean;
};

const BookPrintBatchContext =
  createContext<BookPrintBatchContextValue | null>(null);

function useBookPrintBatch(): BookPrintBatchContextValue {
  const ctx = useContext(BookPrintBatchContext);
  if (!ctx) {
    throw new Error("BookPrintCheckbox/Button 須在 BookPrintBatchProvider 內");
  }
  return ctx;
}

export function BookPrintBatchProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggle = useCallback((questionId: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(questionId)) {
        next.delete(questionId);
      } else {
        next.add(questionId);
      }
      return next;
    });
  }, []);

  const create = useCallback(() => {
    if (pending || selected.size === 0) return;
    setPending(true);
    setError(null);
    void (async () => {
      const result = await createPrintSessionAction({ questionIds: [...selected] });
      setPending(false);
      if (result.ok) {
        setSelected(new Set());
        router.push(`/math/print/${result.sessionId}`);
      } else {
        setError(result.error);
      }
    })();
  }, [pending, selected, router]);

  const value = useMemo(
    () => ({ selected, toggle, create, pending }),
    [selected, toggle, create, pending],
  );

  return (
    <BookPrintBatchContext.Provider value={value}>
      {children}
      {selected.size > 0 ? (
        <div className="fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 flex-wrap items-center gap-3 rounded-2xl border border-[#e2e8f0] bg-white px-5 py-3 shadow-lg">
          <span className="text-sm font-bold text-[#1e293b]">
            已選 {selected.size} 題
          </span>
          {error ? (
            <span className="text-xs font-semibold text-[#b91c1c]">{error}</span>
          ) : null}
          <button
            type="button"
            onClick={() => setSelected(new Set())}
            disabled={pending}
            className="rounded-xl border border-[#e2e8f0] bg-white px-3 py-1.5 text-xs font-semibold text-[#64748b] transition hover:border-[#cbd5e1] hover:text-[#1e293b] disabled:opacity-50"
          >
            取消
          </button>
          <button
            type="button"
            onClick={create}
            disabled={pending}
            className="rounded-xl bg-[#4f46e5] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#4338ca] disabled:opacity-50"
          >
            {pending ? "生成中…" : "🖨️ 生成列印練習"}
          </button>
        </div>
      ) : null}
    </BookPrintBatchContext.Provider>
  );
}

/** 題卡左側批量勾選框（激活 epic 04 佔位，spec B2 入口①）。 */
export function BookPrintCheckbox({
  questionId,
  disabled = false,
}: {
  questionId: string;
  disabled?: boolean;
}) {
  const { selected, toggle } = useBookPrintBatch();
  if (disabled) {
    return (
      <input
        type="checkbox"
        disabled
        title="題目暫不可用，無法勾選"
        className="mt-1 h-4 w-4 accent-[#4f46e5]"
      />
    );
  }
  return (
    <input
      type="checkbox"
      checked={selected.has(questionId)}
      onChange={() => toggle(questionId)}
      title="勾選以生成列印練習"
      className="mt-1 h-4 w-4 accent-[#4f46e5]"
    />
  );
}

/** 側欄「🖨️ 列印練習」激活（epic 04 佔位）：與底部浮條同一創建動作。 */
export function BookPrintPanelButton() {
  const { selected, create, pending } = useBookPrintBatch();
  const empty = selected.size === 0;
  return (
    <button
      type="button"
      onClick={create}
      disabled={empty || pending}
      title={empty ? "先勾選左列題目" : "用勾選的題目生成列印練習"}
      className={`w-full rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
        empty
          ? "cursor-not-allowed border border-[#e2e8f0] bg-white text-[#94a3b8]"
          : "bg-[#4f46e5] text-white hover:bg-[#4338ca]"
      } disabled:opacity-50`}
    >
      {pending ? "生成中…" : "🖨️ 列印練習"}
    </button>
  );
}
