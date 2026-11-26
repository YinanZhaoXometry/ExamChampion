import { GRADES, gradeLabel, stateLabel } from "@/features/list/constants";
import { AddSingleDialog, PasteBatchDialog } from "@/features/list/components";
import { listShengzi } from "@/features/list/queries";

/**
 * The List (字庫) — slices 01–03: the page shell per the DESIGN spine with
 * both entries (單個錄入, 批量貼上), reading real rows through the data
 * layer. Grade grouping, badges and filters arrive in slices 04–05.
 */
export default async function ListPage() {
  const rows = await listShengzi();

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
        <ul className="space-y-3">
          {rows.map((row) => (
            <li
              key={row.id}
              className="rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-sm"
            >
              <span className="text-sm font-bold text-[#1e293b]">{row.text}</span>
              <span className="ml-3 text-xs text-[#64748b]">
                {gradeLabel(row.grade)}
              </span>
              <span className="ml-3 text-xs text-[#64748b]">
                {stateLabel(row.state)}
              </span>
            </li>
          ))}
          {rows.length === 0 && (
            <li className="rounded-2xl border border-dashed border-[#cbd5e1] bg-white/60 p-6 text-center text-sm text-[#64748b]">
              暫無生字詞
            </li>
          )}
        </ul>
        <p className="mt-4 text-xs text-[#94a3b8]">
          年級：{GRADES.map((g) => g.label).join("・")}
        </p>
      </main>
    </div>
  );
}
