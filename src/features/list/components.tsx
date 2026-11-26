"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

import { GRADES } from "./constants";
import { addShengzi } from "./actions";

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
