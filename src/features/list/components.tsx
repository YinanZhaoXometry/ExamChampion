"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

import type { UserSettings } from "@/features/settings/queries";

import {
  DEFAULT_GRADE,
  GRADES,
  HINT_TOO_LONG_MESSAGE,
  SHENGZI_GONE_MESSAGE,
  type GradeCode,
} from "./constants";
import { parseTokens } from "./entries";
import { goToSignIn } from "@/features/auth/client";

import { addShengzi, addShengziBatch, removeShengzi, updateShengzi } from "./actions";

/**
 * 我的年級 (phase 8 issue 01; owner, 2026-12-03): the student's grade, one
 * select in the 字庫's header. Saved through the transitions engine's
 * updateGuidance — the same write path as /math/settings — so the 數學
 * replay is never bypassed. A primary grade also becomes the List's default
 * filter and the dialogs' opening grade; 未設定 clears it. A secondary
 * grade (S1–S6, set on the 數學 side) shows as 未設定 here and is only
 * replaced when the user picks one.
 */
export function MyGradeSelect({
  initial,
  onUpdateGuidance,
}: {
  initial: UserSettings;
  onUpdateGuidance: (input: {
    settings: {
      grade: string | null;
      masteryThreshold: number;
      lightsWindow: number;
    };
  }) => Promise<
    { ok: true; goalId: string | null } | { ok: false; error: string }
  >;
}) {
  const router = useRouter();
  const [grade, setGrade] = useState<string>(initial.grade ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // The settings codes P1–P6 with the 生字詞 labels 小一…小六.
  const primary = GRADES.map((g) => ({ code: g.code.toUpperCase(), label: g.label }));

  function change(next: string) {
    setGrade(next);
    setError(null);
    startTransition(async () => {
      const result = await onUpdateGuidance({
        settings: {
          grade: next === "" ? null : next,
          masteryThreshold: initial.masteryThreshold,
          lightsWindow: initial.lightsWindow,
        },
      });
      if (result.ok) {
        router.refresh();
        return;
      }
      setError("儲存失敗，請再試一次");
    });
  }

  return (
    <label className="flex items-center gap-2 rounded-xl border border-[#e2e8f0] bg-white px-3 py-2 text-xs font-bold text-[#475569]">
      我的年級
      <select
        value={primary.some((g) => g.code === grade) ? grade : ""}
        onChange={(event) => change(event.target.value)}
        disabled={pending}
        className="bg-transparent text-xs font-bold text-[#1e293b] focus:outline-none"
      >
        <option value="">未設定</option>
        {primary.map((g) => (
          <option key={g.code} value={g.code}>
            {g.label}
          </option>
        ))}
      </select>
      {error && (
        <span className="text-[10px] font-semibold text-[#b91c1c]" role="alert">
          {error}
        </span>
      )}
    </label>
  );
}

/** What the dialogs take for one 生字詞 (serializable): what the edit dialog prefills. */
export type ShengziFormRow = { id: string; text: string; grade: string; hint: string };

/**
 * 提示 (phase 4 issue 03; stage-2 PRD FR-10): optional — a blank saves no
 * hint, which clears one that was there. The server trims and caps it.
 */
function HintField({
  value,
  onChange,
}: {
  value: string;
  onChange: (hint: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-bold text-[#475569]">提示</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="例如：學校"
        className="w-full rounded-lg border border-[#e2e8f0] px-3 py-2 text-sm focus:border-[#4f46e5] focus:outline-none"
      />
    </label>
  );
}

function useEscapeToDismiss(open: boolean, onDismiss: () => void) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onDismiss();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onDismiss]);
}

/**
 * Shared overlay + panel (Accessibility Floor): scrim, role=dialog, Tab kept
 * inside the panel, Esc-to-dismiss via useEscapeToDismiss.
 */
function DialogShell({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusables = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])',
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !panelRef.current.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !panelRef.current.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50">
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className="mx-auto mt-24 max-w-xl rounded-2xl bg-white p-6 shadow-lg"
      >
        {children}
      </div>
    </div>
  );
}

function GradeSelect({ value, onChange }: { value: string; onChange: (grade: string) => void }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-bold text-[#475569]">年級</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-lg border border-[#e2e8f0] px-3 py-2 text-sm focus:border-[#4f46e5] focus:outline-none"
      >
        {GRADES.map((g) => (
          <option key={g.code} value={g.code}>
            {g.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function DialogButtons({
  error,
  pending,
  confirmLabel,
  onSubmit,
  onDismiss,
}: {
  error: string | null;
  pending: boolean;
  confirmLabel: string;
  onSubmit: () => void;
  onDismiss: () => void;
}) {
  return (
    <div className="flex items-center justify-end gap-3">
      {error && (
        <p className="mr-auto text-sm font-semibold text-[#b91c1c]">{error}</p>
      )}
      <button
        type="button"
        onClick={onDismiss}
        className="rounded-xl border border-[#e2e8f0] bg-white px-4 py-2 text-sm text-[#64748b] hover:bg-slate-50"
      >
        取消
      </button>
      <button
        type="button"
        onClick={onSubmit}
        disabled={pending}
        className="rounded-xl bg-[#4f46e5] px-4 py-2 text-sm font-bold text-white hover:bg-[#4338ca] disabled:opacity-50"
      >
        {pending ? confirmLabel : "儲存"}
      </button>
    </div>
  );
}

const DUPLICATE_ERROR = "這個生字詞已經在字庫裡";
const EMPTY_ERROR = "請輸入生字詞";

function errorFor(
  reason:
    | "empty"
    | "duplicate"
    | "invalid_grade"
    | "hint_too_long"
    | "not_found",
): string {
  return reason === "duplicate"
    ? DUPLICATE_ERROR
    : reason === "invalid_grade"
      ? "請選擇年級"
      : reason === "hint_too_long"
        ? HINT_TOO_LONG_MESSAGE
        : reason === "not_found"
          ? SHENGZI_GONE_MESSAGE
          : EMPTY_ERROR;
}

/**
 * ＋ 新增生字詞 — the 單個錄入 dialog for adding one 生字詞 (stage-1 slice
 * 02; phase 4 issue 03 adds 提示; phase 8 issue 01 opens it on 我的年級,
 * falling back to the old fixed default).
 */
export function AddSingleDialog({
  defaultGrade = DEFAULT_GRADE,
}: {
  defaultGrade?: GradeCode;
} = {}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [grade, setGrade] = useState<string>(defaultGrade);
  const [hint, setHint] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const triggerRef = useRef<HTMLButtonElement>(null);

  function dismiss() {
    setOpen(false);
    triggerRef.current?.focus();
  }
  useEscapeToDismiss(open, dismiss);

  function submit() {
    setError(null);
    startTransition(async () => {
      const result = await addShengzi({ text, grade, hint });
      if (result.ok) {
        setOpen(false);
        triggerRef.current?.focus();
        router.refresh();
        return;
      }
      if (result.reason === "unauthorized") return goToSignIn();
      setError(errorFor(result.reason));
    });
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          setText("");
          setGrade(defaultGrade);
          setHint("");
          setError(null);
          setOpen(true);
        }}
        className="rounded-xl bg-[#4f46e5] px-4 py-2 text-sm font-bold text-white hover:bg-[#4338ca] disabled:opacity-50"
      >
        ＋ 新增生字詞
      </button>

      {open && (
        <DialogShell label="單個錄入">
          <h2 className="text-base font-extrabold text-[#1e293b]">單個錄入</h2>
          <div className="mt-4 flex flex-col gap-4">
            <label className="block">
              <span className="mb-1 block text-xs font-bold text-[#475569]">生字詞</span>
              <input
                autoFocus
                value={text}
                onChange={(event) => setText(event.target.value)}
                className="w-full rounded-lg border border-[#e2e8f0] px-3 py-2 text-sm focus:border-[#4f46e5] focus:outline-none"
              />
            </label>
            <GradeSelect value={grade} onChange={setGrade} />
            <HintField value={hint} onChange={setHint} />
            <DialogButtons
              error={error}
              pending={pending}
              confirmLabel="錄入中…"
              onSubmit={submit}
              onDismiss={dismiss}
            />
          </div>
        </DialogShell>
      )}
    </>
  );
}

/**
 * 📋 批量貼上 — the paste dialog (slice 03): live count 共 N 個 as tokens
 * parse; 儲存 → 處理中… → result line behind 完成; a batch never spans
 * grades (phase 8 issue 01: it opens on 我的年級, falling back to the old
 * fixed default); retry after a failure is idempotent.
 */
export function PasteBatchDialog({
  defaultGrade = DEFAULT_GRADE,
}: {
  defaultGrade?: GradeCode;
} = {}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [raw, setRaw] = useState("");
  const [grade, setGrade] = useState<string>(defaultGrade);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ added: number; skipped: number } | null>(null);
  const [pending, startTransition] = useTransition();
  const triggerRef = useRef<HTMLButtonElement>(null);

  function dismiss() {
    setOpen(false);
    triggerRef.current?.focus();
  }
  useEscapeToDismiss(open, dismiss);

  function submit() {
    setError(null);
    startTransition(async () => {
      const result = await addShengziBatch({ raw, grade });
      if (result.ok) {
        setResult({ added: result.added, skipped: result.skipped });
        router.refresh();
        return;
      }
      if (result.reason === "unauthorized") return goToSignIn();
      setError(errorFor("invalid_grade"));
    });
  }

  const tokenCount = parseTokens(raw).length;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          setRaw("");
          setGrade(defaultGrade);
          setError(null);
          setResult(null);
          setOpen(true);
        }}
        className="rounded-xl border border-[#e2e8f0] bg-white px-4 py-2 text-sm text-[#64748b] hover:bg-slate-50"
      >
        📋 批量貼上
      </button>

      {open && (
        <DialogShell label="批量貼上">
          {result ? (
            <>
              <p aria-live="polite" className="text-sm font-bold text-[#1e293b]">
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
                  <span aria-live="polite" className="mt-1 block text-xs text-[#64748b]">共 {tokenCount} 個</span>
                </label>
                <GradeSelect value={grade} onChange={setGrade} />
                <DialogButtons
                  error={error}
                  pending={pending}
                  confirmLabel="處理中…"
                  onSubmit={submit}
                  onDismiss={dismiss}
                />
              </div>
            </>
          )}
        </DialogShell>
      )}
    </>
  );
}

/**
 * Row-level 編輯 (stage-1 slice 06; phase 4 issue 03 adds 提示): the 單個錄入
 * dialog, prefilled; updateShengzi excludes the row's own text from the
 * duplicate check.
 */
export function EditDialog({ row }: { row: ShengziFormRow }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(row.text);
  const [grade, setGrade] = useState<string>(row.grade);
  const [hint, setHint] = useState(row.hint);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const triggerRef = useRef<HTMLButtonElement>(null);

  function dismiss() {
    setOpen(false);
    triggerRef.current?.focus();
  }
  useEscapeToDismiss(open, dismiss);

  function submit() {
    setError(null);
    startTransition(async () => {
      const result = await updateShengzi({ id: row.id, text, grade, hint });
      if (result.ok) {
        setOpen(false);
        triggerRef.current?.focus();
        router.refresh();
        return;
      }
      if (result.reason === "unauthorized") return goToSignIn();
      setError(errorFor(result.reason));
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
          setHint(row.hint);
          setError(null);
          setOpen(true);
        }}
        className="text-xs text-[#64748b] hover:text-[#1e293b]"
      >
        編輯
      </button>

      {open && (
        <DialogShell label="單個錄入">
          <h2 className="text-base font-extrabold text-[#1e293b]">單個錄入</h2>
          <div className="mt-4 flex flex-col gap-4">
            <label className="block">
              <span className="mb-1 block text-xs font-bold text-[#475569]">生字詞</span>
              <input
                autoFocus
                value={text}
                onChange={(event) => setText(event.target.value)}
                className="w-full rounded-lg border border-[#e2e8f0] px-3 py-2 text-sm focus:border-[#4f46e5] focus:outline-none"
              />
            </label>
            <GradeSelect value={grade} onChange={setGrade} />
            <HintField value={hint} onChange={setHint} />
            <DialogButtons
              error={error}
              pending={pending}
              confirmLabel="錄入中…"
              onSubmit={submit}
              onDismiss={dismiss}
            />
          </div>
        </DialogShell>
      )}
    </>
  );
}

/**
 * Row-level 刪除 (slice 06): the only destructive act, always through the
 * confirm; hard delete, no undo — re-adding is the recovery path.
 */
export function RemoveButton({ row }: { row: ShengziFormRow }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function remove() {
    if (!window.confirm("確定刪除？")) return;
    startTransition(async () => {
      const result = await removeShengzi(row.id);
      if (!result.ok) {
        if (result.reason === "unauthorized") goToSignIn();
        return;
      }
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
