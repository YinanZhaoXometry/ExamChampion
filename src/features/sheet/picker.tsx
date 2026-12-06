"use client";

import Link from "next/link";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { goToSignIn } from "@/features/auth/client";
import { gradeLabel } from "@/features/list/constants";

import { createPrintSession } from "./actions";
import {
  DEFAULT_KIND,
  DEFAULT_REPETITIONS,
  KINDS,
  REPETITIONS,
  type Repetitions,
  type SheetKind,
} from "./constants";
import { pickerSections, quickPickedIds, type PickerRow } from "./picker-model";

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
      {/* clear-left: the floated legend would otherwise squeeze this grid
          (a BFC narrows itself beside a float) to a one-character column —
          a squeeze main already shipped (found verifying this phase). */}
      <div className="clear-left grid grid-cols-1 gap-2 sm:grid-cols-2">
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
                <span className="block text-sm font-bold">{kind.label}</span>
                <span
                  className={
                    "block text-xs " + (selected ? "text-white/80" : "text-[#64748b]")
                  }
                >
                  {kind.note}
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
 * 每字寫幾遍 (phase 8 issue 03; owner, 2026-12-03): how many empty practice
 * rows a 抄寫 Sheet gives each 生字詞. Radio pills inside their own
 * fieldset, shown only for a 抄寫 Sheet — a 默寫 Sheet writes once, from
 * memory. The count is client state until 生成練習紙 fixes it on the Sheet.
 */
function RepsSwitch({
  value,
  onChange,
}: {
  value: Repetitions;
  onChange: (reps: Repetitions) => void;
}) {
  return (
    <fieldset className="rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-sm">
      <legend className="float-left mb-3 w-full px-1 text-xs font-bold text-[#475569]">
        每字寫幾遍
      </legend>
      {/* clear-left: same floated-legend squeeze as 練習種類 above. */}
      <div className="clear-left flex flex-wrap items-center gap-2">
        {REPETITIONS.map((reps) => {
          const selected = value === reps;
          return (
            <label
              key={reps}
              className={
                "flex cursor-pointer items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold " +
                (selected
                  ? "bg-[#4f46e5] text-white"
                  : "border border-[#e2e8f0] bg-white text-[#334155]")
              }
            >
              <input
                type="radio"
                name="sheet-repetitions"
                value={reps}
                checked={selected}
                onChange={() => onChange(reps)}
                className="accent-[#4f46e5]"
              />
              {reps} 遍
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/**
 * One group of checkbox rows: a 年級 section, or 待複習 (phase 11). Each row
 * wears the chip of its 年級, so a word under 待複習 still says which year it
 * is. An empty group says so only when `emptyNote` is given — 待複習 is not
 * rendered at all when nothing is due.
 */
function PickerSection({
  label,
  badgeClass,
  note,
  rows,
  emptyNote,
  picked,
  onToggle,
  onSelectAll,
}: {
  label: string;
  badgeClass: string;
  note?: string;
  rows: PickerRow[];
  emptyNote?: string;
  picked: Set<string>;
  onToggle: (id: string) => void;
  onSelectAll: () => void;
}) {
  return (
    <section className="rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${badgeClass}`}>
          {label}
        </span>
        {rows.length > 0 && (
          <button
            type="button"
            onClick={onSelectAll}
            className="text-xs text-[#4f46e5] hover:text-[#4338ca]"
          >
            全選本組（{rows.length} 個）
          </button>
        )}
      </div>
      {note && <p className="mt-2 text-xs text-[#92400e]">{note}</p>}
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-[#94a3b8]">{emptyNote}</p>
      ) : (
        <ul className="mt-3 divide-y divide-[#f1f5f9]">
          {rows.map((row) => (
            <li key={row.id}>
              <label
                className={
                  "flex w-full cursor-pointer items-center gap-3 py-2 " +
                  (picked.has(row.id) ? "bg-[#eef2ff]" : "")
                }
              >
                <input
                  type="checkbox"
                  checked={picked.has(row.id)}
                  onChange={() => onToggle(row.id)}
                  className="h-4 w-4 accent-[#4f46e5]"
                />
                <span className="text-sm font-bold text-[#1e293b]">{row.text}</span>
                <span className="ml-auto rounded-full bg-[#dbeafe] px-2 py-0.5 text-xs font-bold text-[#1e40af]">
                  {gradeLabel(row.grade)}
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/**
 * The print picker (stage-1 slice 02; phase 4 issue 02 adds 練習種類;
 * phase 8 issues 01 and 03 add 我的年級 pinning and 每字寫幾遍; phase 11
 * adds 待複習; phase 12 issue 03 adds 一鍵選字): not-known 生字詞 as checkbox
 * rows grouped by 年級 with 我的年級 pinned to the top, per-section 全選本組,
 * 每字寫幾遍 for a 抄寫 Sheet, a sticky selection bar — 已選, 一鍵選字, 清空 —
 * and 生成練習紙 creating the session and opening the preview (UX spines:
 * IA, Component Patterns, Flow 1).
 *
 * 待複習 (phase 11): the 已會 words whose review is due, as a group above
 * the 年級 on a 默寫 Sheet, ticked by default — the child writes them from
 * memory again and marking moves each one along. A 抄寫 Sheet cannot take a
 * 已會 word, so the group leaves with that kind, and the picked ones with it;
 * the server (planSession) enforces the same rule on the save.
 *
 * 一鍵選字 (phase 12 issue 03; the owner, 2026-12-06: 「需要支持一键选择多个
 * 生字，比如15个，这个数量可以设置并且记忆在用户的个人设置中」): one button
 * ticks the saved count of 未會 words — the first in the picker's order
 * (quickPickedIds) — and, on a 默寫 Sheet, the words due for review before
 * them. The count is the user's own setting, changed on 設定; the link beside
 * the button goes there.
 */
export function PrintPicker({
  rows,
  dueRows,
  myGrade,
  pickCount,
}: {
  rows: PickerRow[];
  /** 已會 words whose review is due: 待複習 on a 默寫 Sheet. */
  dueRows: PickerRow[];
  /** 我的年級 (phase 8 issue 01): its section is pinned to the top. */
  myGrade: string | null;
  /** 一鍵選字數量, the user's setting (phase 12 issue 03). */
  pickCount: number;
}) {
  const router = useRouter();
  // Nothing left to copy but words to review: open on 默寫, the only Sheet
  // there is to make.
  const [kind, setKind] = useState<SheetKind>(() =>
    rows.length === 0 && dueRows.length > 0 ? "recall" : DEFAULT_KIND,
  );
  // 待複習 is ticked whenever the Sheet is a 默寫.
  const [picked, setPicked] = useState<Set<string>>(
    () => new Set(kind === "recall" ? dueRows.map((row) => row.id) : []),
  );
  const [repetitions, setRepetitions] = useState<Repetitions>(DEFAULT_REPETITIONS);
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

  function selectRows(group: PickerRow[]) {
    setError(null);
    setPicked((current) => {
      const next = new Set(current);
      for (const row of group) {
        next.add(row.id);
      }
      return next;
    });
  }

  function changeKind(next: SheetKind) {
    setKind(next);
    setError(null);
    // 待複習 comes in ticked with 默寫 and goes out with 抄寫.
    setPicked((current) => {
      const nextPicked = new Set(current);
      for (const row of dueRows) {
        if (next === "recall") {
          nextPicked.add(row.id);
        } else {
          nextPicked.delete(row.id);
        }
      }
      return nextPicked;
    });
  }

  function clearAll() {
    setPicked(new Set());
  }

  function pickQuick() {
    setError(null);
    setPicked(new Set(quickPickedIds({ rows, dueRows, myGrade, kind, count: pickCount })));
  }

  function generate() {
    setError(null);
    startTransition(async () => {
      const result = await createPrintSession({
        pickedIds: [...picked],
        kind,
        repetitions: kind === "copy" ? repetitions : 1,
      });
      if (result.ok) {
        router.push(`/print/${result.id}`);
        return;
      }
      if (result.reason === "unauthorized") return goToSignIn();
      setError(
        result.reason === "empty"
          ? "沒有可印的生字詞，請回字庫看看"
          : result.reason === "invalid_repetitions"
            ? "請重新選擇每字寫幾遍"
            : "請重新選擇練習種類",
      );
    });
  }

  // 我的年級 first (phase 8 issue 01), the rest in school order.
  const sections = pickerSections(rows, myGrade);
  // 一鍵選字 says so when the 未會 words are fewer than the saved count.
  const quickLabel =
    rows.length < pickCount
      ? `一鍵選全部（${rows.length} 個）`
      : `一鍵選 ${pickCount} 個`;

  if (rows.length === 0 && dueRows.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#cbd5e1] bg-white/60 p-6 text-center">
        <p className="text-sm font-bold text-[#1e293b]">目前全部生字詞都已標記為已會</p>
        <Link href="/list" className="mt-2 inline-block text-sm text-[#4f46e5]">
          返回字庫
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="space-y-4">
        <KindSwitch value={kind} onChange={changeKind} />
        {kind === "copy" && (
          <RepsSwitch value={repetitions} onChange={setRepetitions} />
        )}
        {kind === "copy" && dueRows.length > 0 && (
          <p className="rounded-xl border border-[#fde68a] bg-[#fffbeb] px-4 py-2.5 text-sm text-[#92400e]">
            有 {dueRows.length} 個詞到了該複習的時候。練習種類選「默寫」會帶上它們。
          </p>
        )}
        {kind === "recall" && dueRows.length > 0 && (
          <PickerSection
            label="待複習"
            badgeClass="bg-[#fef3c7] text-[#92400e]"
            note="已會、但到了該回頭默一遍的時候，已經幫你勾上。這次默錯了，它會回到未會。"
            rows={dueRows}
            picked={picked}
            onToggle={toggle}
            onSelectAll={() => selectRows(dueRows)}
          />
        )}
        {sections.map((section) => (
          <PickerSection
            key={section.grade}
            label={section.label}
            badgeClass="bg-[#dbeafe] text-[#1e40af]"
            rows={section.rows}
            emptyNote="已全部掌握"
            picked={picked}
            onToggle={toggle}
            onSelectAll={() => selectRows(section.rows)}
          />
        ))}
      </div>
      <div className="sticky bottom-0 mt-4 border-t border-[#e2e8f0] bg-white/95 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <p aria-live="polite" className="text-sm text-[#475569]">
              已選 {picked.size} 個
            </p>
            {rows.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={pickQuick}
                  title="依字庫的順序勾選未會的生字詞；一次選幾個在「設定」裡改"
                  className="rounded-xl border border-[#4f46e5] bg-white px-3 py-1.5 text-xs font-bold text-[#4f46e5] hover:bg-[#eef2ff]"
                >
                  {quickLabel}
                </button>
                <Link
                  href="/math/settings"
                  className="text-xs text-[#64748b] underline-offset-2 hover:text-[#1e293b] hover:underline"
                >
                  調整
                </Link>
              </>
            )}
            {picked.size > 0 && (
              <button
                type="button"
                onClick={clearAll}
                className="text-xs text-[#64748b] hover:text-[#1e293b]"
              >
                清空
              </button>
            )}
          </div>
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
    </div>
  );
}
