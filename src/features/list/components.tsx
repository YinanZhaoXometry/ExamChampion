"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

import { GRADES } from "./constants";
import { parseTokens } from "./entries";
import { addShengzi, addShengziBatch, removeShengzi, updateShengzi } from "./actions";

export type EntryRow = {
  id: string;
  text: string;
  grade: string;
};

/**
 * ＋ 新增生字詞 — the 單個錄入 dialog (UX spines: Component Patterns,
 * State Patterns, Accessibility Floor). Hand-rolled modal on the
 * manual-entry overlay markup; Esc and 取消 dismiss without saving; errors
 * render inline beside the buttons; success closes and refreshes the list.
 */
export function AddSingleDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [grade, setGrade] = useState<string>(GRADES[2].code);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  function openDialog() {
    setText("");
    setGrade(GRADES[2].code);
    setError(null);
    setOpen(true);
  }

  function dismiss() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  function submit() {
    setError(null);
    startTransition(async () => {
      const result = await addShengzi({ text, grade });
      if (result.ok) {
        setOpen(false);
        triggerRef.current?.focus();
        router.refresh();
        return;
      }
      setError(
        result.reason === "duplicate"
          ? "這個生字詞已經在字庫裡"
          : result.reason === "invalid_grade"
            ? "請選擇年級"
            : "請輸入生字詞",
      );
    });
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={openDialog}
        className="rounded-xl bg-[#4f46e5] px-4 py-2 text-sm font-bold text-white hover:bg-[#4338ca] disabled:opacity-50"
      >
        ＋ 新增生字詞
      </button>

      {open && (
        <div className="fixed inset-0 z-50 bg-slate-900/50">
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="單個錄入"
            className="mx-auto mt-24 max-w-xl rounded-2xl bg-white p-6 shadow-lg"
          >
            <h2 className="text-base font-extrabold text-[#1e293b]">單個錄入</h2>
            <div className="mt-4 flex flex-col gap-4">
              <label className="block">
                <span className="mb-1 block text-xs font-bold text-[#475569]">
                  生字詞
                </span>
                <input
                  autoFocus
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  className="w-full rounded-lg border border-[#e2e8f0] px-3 py-2 text-sm focus:border-[#4f46e5] focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-bold text-[#475569]">
                  年級
                </span>
                <select
                  value={grade}
                  onChange={(event) => setGrade(event.target.value)}
                  className="w-full rounded-lg border border-[#e2e8f0] px-3 py-2 text-sm focus:border-[#4f46e5] focus:outline-none"
                >
                  {GRADES.map((g) => (
                    <option key={g.code} value={g.code}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex items-center justify-end gap-3">
                {error && (
                  <p className="mr-auto text-sm font-semibold text-[#b91c1c]">
                    {error}
                  </p>
                )}
                <button
                  type="button"
                  onClick={dismiss}
                  className="rounded-xl border border-[#e2e8f0] bg-white px-4 py-2 text-sm text-[#64748b] hover:bg-slate-50"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={submit}
                  disabled={pending}
                  className="rounded-xl bg-[#4f46e5] px-4 py-2 text-sm font-bold text-white hover:bg-[#4338ca] disabled:opacity-50"
                >
                  {pending ? "錄入中…" : "儲存"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/**
 * 📋 批量貼上 — the paste dialog (UX spines: Component Patterns 批量貼上,
 * State Patterns Success, Flow 1). Live count 共 N 個 as tokens parse;
 * 儲存 → 處理中… → result line 新增 X 個，略過重複 Y 個 behind 完成;
 * a batch never spans grades; retry after a failure is idempotent.
 */
export function PasteBatchDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [raw, setRaw] = useState("");
  const [grade, setGrade] = useState<string>(GRADES[2].code);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ added: number; skipped: number } | null>(null);
  const [pending, startTransition] = useTransition();
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  function openDialog() {
    setRaw("");
    setGrade(GRADES[2].code);
    setError(null);
    setResult(null);
    setOpen(true);
  }

  function dismiss() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  function submit() {
    setError(null);
    startTransition(async () => {
      const result = await addShengziBatch({ raw, grade });
      if (result.ok) {
        setResult({ added: result.added, skipped: result.skipped });
        router.refresh();
        return;
      }
      setError("請選擇年級");
    });
  }

  const tokenCount = parseTokens(raw).length;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={openDialog}
        className="rounded-xl border border-[#e2e8f0] bg-white px-4 py-2 text-sm text-[#64748b] hover:bg-slate-50"
      >
        📋 批量貼上
      </button>

      {open && (
        <div className="fixed inset-0 z-50 bg-slate-900/50">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="批量貼上"
            className="mx-auto mt-24 max-w-xl rounded-2xl bg-white p-6 shadow-lg"
          >
            {result ? (
              <>
                <p className="text-sm font-bold text-[#1e293b]">
                  新增 {result.added} 個，略過重複 {result.skipped} 個
                </p>
                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={dismiss}
                    className="rounded-xl bg-[#4f46e5] px-4 py-2 text-sm font-bold text-white hover:bg-[#4338ca]"
                  >
                    完成
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2 className="text-base font-extrabold text-[#1e293b]">批量貼上</h2>
                <div className="mt-4 flex flex-col gap-4">
                  <label className="block">
                    <span className="mb-1 block text-xs font-bold text-[#475569]">
                      生字詞（換行或空格分隔）
                    </span>
                    <textarea
                      autoFocus
                      rows={6}
                      value={raw}
                      onChange={(event) => setRaw(event.target.value)}
                      className="w-full rounded-lg border border-[#e2e8f0] px-3 py-2 text-sm focus:border-[#4f46e5] focus:outline-none"
                    />
                    <span className="mt-1 block text-xs text-[#64748b]">
                      共 {tokenCount} 個
                    </span>
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-xs font-bold text-[#475569]">
                      年級
                    </span>
                    <select
                      value={grade}
                      onChange={(event) => setGrade(event.target.value)}
                      className="w-full rounded-lg border border-[#e2e8f0] px-3 py-2 text-sm focus:border-[#4f46e5] focus:outline-none"
                    >
                      {GRADES.map((g) => (
                        <option key={g.code} value={g.code}>
                          {g.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="flex items-center justify-end gap-3">
                    {error && (
                      <p className="mr-auto text-sm font-semibold text-[#b91c1c]">
                        {error}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={dismiss}
                      className="rounded-xl border border-[#e2e8f0] bg-white px-4 py-2 text-sm text-[#64748b] hover:bg-slate-50"
                    >
                      取消
                    </button>
                    <button
                      type="button"
                      onClick={submit}
                      disabled={pending}
                      className="rounded-xl bg-[#4f46e5] px-4 py-2 text-sm font-bold text-white hover:bg-[#4338ca] disabled:opacity-50"
                    >
                      {pending ? "處理中…" : "儲存"}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}

/**
 * Row-level 編輯 (slice 06): the 單個錄入 dialog, prefilled with the row's
 * word and grade; updateShengzi excludes the row's own text from the
 * duplicate check. Same pending, error, and refresh behavior as adding.
 */
export function EditDialog({ row }: { row: EntryRow }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(row.text);
  const [grade, setGrade] = useState<string>(row.grade);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  function dismiss() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  function submit() {
    setError(null);
    startTransition(async () => {
      const result = await updateShengzi({ id: row.id, text, grade });
      if (result.ok) {
        setOpen(false);
        triggerRef.current?.focus();
        router.refresh();
        return;
      }
      setError(
        result.reason === "duplicate"
          ? "這個生字詞已經在字庫裡"
          : result.reason === "invalid_grade"
            ? "請選擇年級"
            : "請輸入生字詞",
      );
    });
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          setText(row.text);
          setGrade(row.grade);
          setError(null);
          setOpen(true);
        }}
        className="text-xs text-[#64748b] hover:text-[#1e293b]"
      >
        編輯
      </button>

      {open && (
        <div className="fixed inset-0 z-50 bg-slate-900/50">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="單個錄入"
            className="mx-auto mt-24 max-w-xl rounded-2xl bg-white p-6 shadow-lg"
          >
            <h2 className="text-base font-extrabold text-[#1e293b]">單個錄入</h2>
            <div className="mt-4 flex flex-col gap-4">
              <label className="block">
                <span className="mb-1 block text-xs font-bold text-[#475569]">
                  生字詞
                </span>
                <input
                  autoFocus
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  className="w-full rounded-lg border border-[#e2e8f0] px-3 py-2 text-sm focus:border-[#4f46e5] focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-bold text-[#475569]">
                  年級
                </span>
                <select
                  value={grade}
                  onChange={(event) => setGrade(event.target.value)}
                  className="w-full rounded-lg border border-[#e2e8f0] px-3 py-2 text-sm focus:border-[#4f46e5] focus:outline-none"
                >
                  {GRADES.map((g) => (
                    <option key={g.code} value={g.code}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex items-center justify-end gap-3">
                {error && (
                  <p className="mr-auto text-sm font-semibold text-[#b91c1c]">
                    {error}
                  </p>
                )}
                <button
                  type="button"
                  onClick={dismiss}
                  className="rounded-xl border border-[#e2e8f0] bg-white px-4 py-2 text-sm text-[#64748b] hover:bg-slate-50"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={submit}
                  disabled={pending}
                  className="rounded-xl bg-[#4f46e5] px-4 py-2 text-sm font-bold text-white hover:bg-[#4338ca] disabled:opacity-50"
                >
                  {pending ? "處理中…" : "儲存"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/**
 * Row-level 刪除 (slice 06): the only destructive act, always through the
 * confirm; hard delete, no undo — re-adding is the recovery path.
 */
export function RemoveButton({ row }: { row: EntryRow }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function remove() {
    if (!window.confirm("確定刪除？")) return;
    startTransition(async () => {
      await removeShengzi(row.id);
      router.refresh();
    });
  }

  return (
    <button
      type="button"
      onClick={remove}
      disabled={pending}
      className="text-xs text-[#64748b] hover:text-[#1e293b] disabled:opacity-50"
    >
      刪除
    </button>
  );
}
