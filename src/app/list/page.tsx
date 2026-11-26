import Link from "next/link";

import { gradeLabel, stateLabel } from "@/features/list/constants";
import {
  AddSingleDialog,
  EditDialog,
  PasteBatchDialog,
  RemoveButton,
} from "@/features/list/components";
import { FILTER_GROUPS, filterHref, resolveFilters } from "@/features/list/filters";
import { listShengzi } from "@/features/list/queries";
import { groupByGrade } from "@/features/list/view";

/**
 * The List (字庫) — slice 06: rows gain 編輯 and 刪除; filters from slice 05.
 * The dialog behaviors are the UX spines' contract; actions validate through
 * the pure seam before touching the database.
 */
export default async function ListPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const filters = resolveFilters(params);
  const allRows = await listShengzi();
  const rows = allRows.filter(
    (row) =>
      (filters.grade === "all" || row.grade === filters.grade) &&
      (filters.state === "all" || row.state === filters.state),
  );
  const sections = groupByGrade(rows);

  const pillClass = (active: boolean) =>
    active
      ? "rounded-full bg-[#4f46e5] px-3 py-1 text-xs font-bold text-white"
      : "rounded-full border border-[#e2e8f0] bg-white px-3 py-1 text-xs text-[#475569] hover:bg-slate-50";

  return (
    <div className="min-h-screen bg-[#f6f7fb]">
      <header className="border-b border-[#e2e8f0] bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <h1 className="text-lg font-extrabold text-[#1e293b]">字庫</h1>
          <div className="flex items-center gap-2">
            <PasteBatchDialog />
            <AddSingleDialog />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-6 py-6">
        <div className="space-y-2">
          {FILTER_GROUPS.map((group) => (
            <div key={group.key} className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#94a3b8]">{group.label}</span>
              {group.options.map((option) => {
                const active = filters[group.key] === option.code;
                return (
                  <Link
                    key={option.code}
                    href={filterHref(filters, group.key, option.code)}
                    className={pillClass(active)}
                  >
                    {option.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
        <div className="mt-4 space-y-4">
        {rows.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-[#cbd5e1] bg-white/60 p-6 text-center">
            <h2 className="text-base font-extrabold text-[#1e293b]">
              {allRows.length === 0 ? "尚未錄入生字詞" : "沒有符合篩選的生字詞"}
            </h2>
            <p className="mt-1 text-sm text-[#64748b]">
              {allRows.length === 0
                ? "從學校的默書範圍開始，把生字詞錄進字庫"
                : "換一組年級或狀態再試"}
            </p>
            {allRows.length === 0 && (
              <div className="mt-4 flex justify-center">
                <AddSingleDialog />
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {sections.map((section) => (
              <section
                key={section.grade}
                className="rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#dbeafe] px-2.5 py-0.5 text-xs font-bold text-[#1e40af]">
                    {gradeLabel(section.grade)}
                  </span>
                  <span className="text-xs font-bold text-[#94a3b8]">
                    共 {section.count} 個
                  </span>
                </div>
                {section.rows.length === 0 ? (
                  <p className="mt-3 text-sm text-[#94a3b8]">暫無生字詞</p>
                ) : (
                  <ul className="mt-3 divide-y divide-[#f1f5f9]">
                    {section.rows.map((row) => (
                      <li key={row.id} className="flex items-center justify-between py-2">
                        <span className="text-sm font-bold text-[#1e293b]">{row.text}</span>
                        <span className="flex items-center gap-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              row.state === "known"
                                ? "bg-[#dcfce7] text-[#166534]"
                                : "bg-[#f1f5f9] text-[#475569]"
                            }`}
                          >
                            {stateLabel(row.state)}
                          </span>
                          <EditDialog row={{ id: row.id, text: row.text, grade: row.grade }} />
                          <RemoveButton
                            row={{ id: row.id, text: row.text, grade: row.grade }}
                          />
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        )}
        </div>
      </main>
    </div>
  );
}
