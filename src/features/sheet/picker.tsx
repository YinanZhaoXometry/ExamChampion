"use client";

import Link from "next/link";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { GRADES } from "@/features/list/constants";

import { createPrintSession } from "./actions";
import { DEFAULT_KIND, KINDS, kindLabel, type SheetKind } from "./constants";

export type PickerRow = {
  id: string;
  text: string;
  grade: string;
};

/** One line under each kind on the switch (ux-recall-sheet, 練習種類). */
const KIND_NOTES: Record<SheetKind, string> = {
  copy: "有範字可照著寫",
  recall: "只有拼音和提示，憑記憶寫",
};

/**
 * 練習種類 (phase 4 issue 02): a real radio group — fieldset with a legend,
 * each option a radio inside its label. The chosen kind fills the accent; the
 * kind is client state until 生成練習紙 stores it on the Sheet.
 */
function KindSwitch({
  value,
  onChange,
}: {
  value: SheetKind;
  onChange: (kind: SheetKind) => void;
}) {
  return (
    <fieldset className="rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-sm">
      <legend className="float-left mb-3 w-full px-1 text-xs font-bold text-[#475569]">
        練習種類
      </legend>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {KINDS.map((kind) => {
          const selected = value === kind.code;
          return (
            <label
              key={kind.code}
              className={
                "flex cursor-pointer items-start gap-3 rounded-xl px-4 py-3 " +
                (selected
                  ? "bg-[#4f46e5] text-white"
                  : "border border-[#e2e8f0] bg-white text-[#334155]")
              }
            >
              <input
                type="radio"
                name="sheet-kind"
                value={kind.code}
                checked={selected}
                onChange={() => onChange(kind.code)}
                className="mt-1 accent-[#4f46e5]"
              />
              <span>
                <span className="block text-sm font-bold">{kindLabel(kind.code)}</span>
                <span
                  className={
                    "block text-xs " + (selected ? "text-white/80" : "text-[#64748b]")
                  }
                >
                  {KIND_NOTES[kind.code]}
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/**
 * The print picker (stage-1 slice 02; phase 4 issue 02 adds 練習種類):
 * not-known 生字詞 as checkbox rows grouped by 年級, per-section 全選本組,
 * sticky selection bar, 生成練習紙 creating the session and opening the
 * preview (UX spines: IA, Component Patterns, Flow 1).
 */
export function PrintPicker({ rows }: { rows: PickerRow[] }) {
  const router = useRouter();
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [kind, setKind] = useState<SheetKind>(DEFAULT_KIND);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function toggle(id: string) {
    setError(null);
    setPicked((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function selectGrade(grade: string) {
    setError(null);
    setPicked((current) => {
      const next = new Set(current);
      for (const row of rows) {
        if (row.grade === grade) next.add(row.id);
      }
      return next;
    });
  }

  function clearAll() {
    setPicked(new Set());
  }

  function generate() {
    setError(null);
    startTransition(async () => {
      const result = await createPrintSession({ pickedIds: [...picked], kind });
      if (result.ok) {
        router.push(`/print/${result.id}`);
        return;
      }
      setError(
        result.reason === "empty"
          ? "沒有可印的生字詞，請回字庫看看"
          : "請重新選擇練習種類",
      );
    });
  }

  const sections = GRADES.map((grade) => ({
    grade: grade.code,
    label: grade.label,
    rows: rows.filter((row) => row.grade === grade.code),
  }));

  return (
    <div>
      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#cbd5e1] bg-white/60 p-6 text-center">
          <p className="text-sm font-bold text-[#1e293b]">目前全部生字詞都已標記為已會</p>
          <Link
            href="/list"
            className="mt-2 inline-block text-sm text-[#4f46e5]"
          >
            返回字庫
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            <KindSwitch value={kind} onChange={setKind} />
            {sections.map((section) => (
              <section
                key={section.grade}
                className="rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#dbeafe] px-2.5 py-0.5 text-xs font-bold text-[#1e40af]">
                    {section.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => selectGrade(section.grade)}
                    className="text-xs text-[#4f46e5] hover:text-[#4338ca]"
                  >
                    全選本組（{section.rows.length} 個）
                  </button>
                </div>
                {section.rows.length === 0 ? (
                  <p className="mt-3 text-sm text-[#94a3b8]">已全部掌握</p>
                ) : (
                  <ul className="mt-3 divide-y divide-[#f1f5f9]">
                    {section.rows.map((row) => (
                      <li key={row.id}>
                        <label className={"flex w-full cursor-pointer items-center gap-3 py-2 " + (picked.has(row.id) ? "bg-[#eef2ff]" : "")}>
                          <input
                            type="checkbox"
                            checked={picked.has(row.id)}
                            onChange={() => toggle(row.id)}
                            className="h-4 w-4 accent-[#4f46e5]"
                          />
                          <span className="text-sm font-bold text-[#1e293b]">
                            {row.text}
                          </span>
                          <span className="ml-auto rounded-full bg-[#dbeafe] px-2 py-0.5 text-xs font-bold text-[#1e40af]">
                            {section.label}
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
          <div className="sticky bottom-0 mt-4 border-t border-[#e2e8f0] bg-white/95 py-3">
            <div className="flex items-center justify-between gap-3">
              <p aria-live="polite" className="text-sm text-[#475569]">
                已選 {picked.size} 個（目標約 20）
                {picked.size > 0 && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="ml-3 text-xs text-[#64748b] hover:text-[#1e293b]"
                  >
                    清空
                  </button>
                )}
              </p>
              {error && (
                <p className="text-sm font-semibold text-[#b91c1c]">{error}</p>
              )}
              <button
                type="button"
                onClick={generate}
                disabled={picked.size === 0 || pending}
                className="rounded-xl bg-[#4f46e5] px-4 py-2 text-sm font-bold text-white hover:bg-[#4338ca] disabled:opacity-50"
              >
                {pending ? "生成中…" : "🖨️ 生成練習紙"}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
