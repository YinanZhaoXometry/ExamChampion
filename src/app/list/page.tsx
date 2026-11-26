import { gradeLabel, stateLabel } from "@/features/list/constants";
import { AddSingleDialog, PasteBatchDialog } from "@/features/list/components";
import { listShengzi } from "@/features/list/queries";
import { groupByGrade } from "@/features/list/view";

/**
 * The List (字庫) — slice 04: six grade sections in school order with counts,
 * state badges, and the empty states (EXPERIENCE.md IA and State Patterns).
 * Slice 05 adds the filter row; slice 06 adds the row actions.
 */
export default async function ListPage() {
  const rows = await listShengzi();
  const sections = groupByGrade(rows);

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
        {rows.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#cbd5e1] bg-white/60 p-6 text-center">
            <h2 className="text-base font-extrabold text-[#1e293b]">尚未錄入生字詞</h2>
            <p className="mt-1 text-sm text-[#64748b]">
              從學校的默書範圍開始，把生字詞錄進字庫
            </p>
            <div className="mt-4 flex justify-center">
              <AddSingleDialog />
            </div>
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
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            row.state === "known"
                              ? "bg-[#dcfce7] text-[#166534]"
                              : "bg-[#f1f5f9] text-[#475569]"
                          }`}
                        >
                          {stateLabel(row.state)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
