"use client";

import Link from "next/link";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { GRADES, gradeLabel } from "@/features/list/constants";

import { createPrintSession } from "./actions";

export type PickerRow = {
  id: string;
  text: string;
  grade: string;
};

/**
 * The print picker (slice 02): not-known 生字詞 as checkbox rows grouped by
 * 年級, per-section 全選本組, sticky selection bar, 生成練習紙 creating the
 * session and opening the preview (UX spines: IA, Component Patterns,
 * Flow 1).
 */
export function PrintPicker({ rows }: { rows: PickerRow[] }) {
  const router = useRouter();
  const [picked, setPicked] = useState<Set<string>>(new Set());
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
      const result = await createPrintSession({ pickedIds: [...picked] });
      if (result.ok) {
        router.push(`/print/${result.id}`);
        return;
      }
      setError("沒有可印的生字詞，請回字庫看看");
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
