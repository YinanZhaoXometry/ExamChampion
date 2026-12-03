import type { Metadata } from "next";
import Link from "next/link";

import { requirePageUser } from "@/features/auth/session";
import { DEFAULT_GRADE, gradeLabel, stateLabel } from "@/features/list/constants";
import {
  AddSingleDialog,
  EditDialog,
  MyGradeSelect,
  PasteBatchDialog,
  RemoveButton,
  type ShengziFormRow,
} from "@/features/list/components";
import { FILTER_GROUPS, filterHref, filterRows, resolveFilters } from "@/features/list/filters";
import { vocabGradeFor } from "@/features/list/my-grade";
import { listShengzi } from "@/features/list/queries";
import { getUserSettings } from "@/features/settings";
import { updateGuidance } from "@/features/transitions";
import { groupByGrade } from "@/features/list/view";

import { AppHeader } from "../_components/app-header";

// A blocking route (Cache Components): nothing can show before the session is
// known, so the page is rendered whole per request instead of streaming a
// shell first.
export const instant = false;

// The tab reads the screen's name under the root layout's template (phase 7 issue 04).
export const metadata: Metadata = { title: "字庫" };

/**
 * The List (字庫) — slice 05 filters + slice 06 row actions; phase 8 issue
 * 01 adds 我的年級: the header select (saved through the transitions
 * engine), the grade filter defaulting to it (an explicit ?grade=all still
 * shows everything), and the entry dialogs opening on it. Filtered-empty
 * renders the sections' 暫無生字詞 states; only a truly empty ledger shows
 * the 尚未錄入生字詞 card (EXPERIENCE.md State Patterns; review: the invented
 * no-match card was removed). A signed-out visitor is sent to /login first
 * (phase 5 issue 03, FR-13).
 */
export default async function ListPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePageUser("/list");
  const params = await searchParams;
  const [allRows, settings] = await Promise.all([
    listShengzi(user.id),
    getUserSettings(user.id),
  ]);
  const myGrade = vocabGradeFor(settings.grade);
  const filters = resolveFilters(params, myGrade);
  const rows = filterRows(allRows, filters);
  const sections = groupByGrade(rows);
  const formRow = (row: ShengziFormRow): ShengziFormRow => ({
    id: row.id,
    text: row.text,
    grade: row.grade,
    hint: row.hint,
  });
  // The dialogs open on 我的年級, the old fixed default only without one.
  const entryGrade = myGrade ?? DEFAULT_GRADE;

  const pillClass = (active: boolean) =>
    active
      ? "rounded-full bg-[#4f46e5] px-3 py-1 text-xs font-bold text-white"
      : "rounded-full border border-[#e2e8f0] bg-white px-3 py-1 text-xs text-[#475569] hover:bg-slate-50";

  return (
    <div className="min-h-screen bg-[#f6f7fb]">
      <AppHeader title="字庫" user={user}>
        <MyGradeSelect initial={settings} onUpdateGuidance={updateGuidance} />
        <PasteBatchDialog defaultGrade={entryGrade} />
        <AddSingleDialog defaultGrade={entryGrade} />
      </AppHeader>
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
                    href={filterHref(filters, group.key, option.code, {
                      // With 我的年級 set, the 全部 pill writes ?grade=all —
                      // a bare /list would re-apply the default (issue 01).
                      pinAll: group.key === "grade" && myGrade !== null,
                    })}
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
        {allRows.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#cbd5e1] bg-white/60 p-6 text-center">
            <h2 className="text-base font-extrabold text-[#1e293b]">尚未錄入生字詞</h2>
            <p className="mt-1 text-sm text-[#64748b]">
              從學校的默書範圍開始，把生字詞錄進字庫
            </p>
            <div className="mt-4 flex justify-center">
              <AddSingleDialog defaultGrade={entryGrade} />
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
                          <EditDialog row={formRow(row)} />
                          <RemoveButton row={formRow(row)} />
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
