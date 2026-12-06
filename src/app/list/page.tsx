import type { Metadata } from "next";
import Link from "next/link";

import { requirePageUser } from "@/features/auth/session";
import {
  DEFAULT_GRADE,
  GRADES,
  displayStateLabel,
  gradeLabel,
  type DisplayState,
} from "@/features/list/constants";
import {
  AddSingleDialog,
  EditDialog,
  MarkNotKnownButton,
  PasteBatchDialog,
  RemoveButton,
  type ShengziFormRow,
} from "@/features/list/components";
import { displayState, type ReviewFields } from "@/features/list/review";
import { FILTER_GROUPS, filterHref, filterRows, resolveFilters } from "@/features/list/filters";
import { vocabGradeFor } from "@/features/list/my-grade";
import { listShengzi } from "@/features/list/queries";
import { getUserSettings } from "@/features/settings";
import { groupByGrade } from "@/features/list/view";

import { AppShell } from "../_components/app-shell";

// A blocking route (Cache Components): nothing can show before the session is
// known, so the page is rendered whole per request instead of streaming a
// shell first.
export const instant = false;

// The tab reads the screen's name under the root layout's template (phase 7 issue 04).
export const metadata: Metadata = { title: "字庫" };

// What a word's chip wears by what it shows as (phase 11): the label carries
// the meaning, the colour only repeats it.
const CHIP_CLASS: Record<DisplayState, string> = {
  not_known: "bg-[#f1f5f9] text-[#475569]",
  due: "bg-[#fef3c7] text-[#92400e]",
  known: "bg-[#dcfce7] text-[#166534]",
  settled: "bg-[#d1fae5] text-[#065f46]",
};

// One line on each chip: what the state means for the next Sheet.
function chipTitle(row: ReviewFields, shown: DisplayState): string {
  if (shown === "not_known") return "還沒會：下一次抄寫或默寫會帶上它";
  if (shown === "due") return "已會，但到了該回頭默一遍的時候：下一次默寫會帶上它";
  if (shown === "settled") return "已會，四次複習都通過：不用再複習";
  const again = row.nextReviewAt?.toLocaleDateString("zh-HK", {
    month: "numeric",
    day: "numeric",
    timeZone: "Asia/Hong_Kong",
  });
  return `已會；${again} 再回頭默一遍`;
}

/**
 * The List (字庫) — slice 05's state filter + slice 06's row actions. Phase
 * 10 (owner, 2026-12-03: 「不需要一个按照年级筛选的东西」): the grade is no
 * longer a filter — the List follows 我的年級, user information set in 設定,
 * and shows that grade's 生字詞 alone (one section); without one it shows
 * all six under a prompt to go set it. Filtered-empty renders the
 * sections' 暫無生字詞 states; only a truly empty ledger shows the
 * 尚未錄入生字詞 card (EXPERIENCE.md State Patterns). A signed-out visitor
 * is sent to /login first (phase 5 issue 03, FR-13). Phase 11: each row's
 * chip follows the review behind 已會 (待複習, 穩固), and a 已會 row offers
 * 標回未會; the 狀態 pills still sort by the RULE-3 pair.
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
  // One reading of the clock per render: every chip derives from the same now.
  const now = new Date();
  // One section for 我的年級; without one, the six in school order.
  const sections = groupByGrade(
    rows,
    myGrade ? GRADES.filter((g) => g.code === myGrade) : undefined,
  );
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
    <AppShell
      title={myGrade ? `字庫 · ${gradeLabel(myGrade)}` : "字庫"}
      user={user}
      actions={
        <>
          <PasteBatchDialog defaultGrade={entryGrade} />
          <AddSingleDialog defaultGrade={entryGrade} />
        </>
      }
    >
      <div>
        {myGrade === null && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#dbeafe] bg-[#eff6ff] px-4 py-3">
            <p className="text-sm text-[#1e40af]">
              到 設定 選擇年級後，字庫會只顯示該年級的生字詞
            </p>
            <Link
              href="/math/settings"
              className="rounded-full bg-[#4f46e5] px-3 py-1 text-xs font-bold text-white"
            >
              前往設定
            </Link>
          </div>
        )}
        <div className="space-y-2">
          {FILTER_GROUPS.map((group) => (
            <div key={group.key} className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#94a3b8]">{group.label}</span>
              {group.options.map((option) => {
                const active = filters[group.key] === option.code;
                return (
                  <Link
                    key={option.code}
                    href={filterHref(filters, option.code)}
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
                    {section.rows.map((row) => {
                      // The chip follows the review too (phase 11): 已會 shows
                      // as 待複習 once its review is due, 穩固 after four passes.
                      const shown = displayState(row, now);
                      return (
                        <li key={row.id} className="flex items-center justify-between py-2">
                          <span className="text-sm font-bold text-[#1e293b]">{row.text}</span>
                          <span className="flex items-center gap-3">
                            <span
                              title={chipTitle(row, shown)}
                              className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${CHIP_CLASS[shown]}`}
                            >
                              {displayStateLabel(shown)}
                            </span>
                            {row.state === "known" && <MarkNotKnownButton row={formRow(row)} />}
                            <EditDialog row={formRow(row)} />
                            <RemoveButton row={formRow(row)} />
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            ))}
          </div>
        )}
        </div>
      </div>
    </AppShell>
  );
}
