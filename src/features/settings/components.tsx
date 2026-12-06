"use client";

import { useState, useTransition } from "react";

// 設定變更屬 Learning Transition（與掌握狀態重放、推薦快照重算原子聯動），
// 由路由層注入 transitions.updateGuidance 保持 AD-11 單向無環。
// 例外：語文的一鍵選字數量（phase 12 issue 03）不是 Transition，由路由層
// 注入 sheet 的 updateSheetPickCount，同一個「儲存設定」一起存。
import {
  GRADES,
  SHEET_PICK_COUNT_MAX,
  SHEET_PICK_COUNT_MIN,
} from "@/features/settings/constants";
import type { UserSettings } from "@/features/settings/queries";

/** clamp 的 UI 一側（spec B3）：stepper 收邊 1–10 / 5–10 / 5–30。 */
const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));

const GRADE_LABELS: Record<string, string> = {
  P1: "小學 P1",
  P2: "小學 P2",
  P3: "小學 P3",
  P4: "小學 P4",
  P5: "小學 P5",
  P6: "小學 P6",
  S1: "中學 S1",
  S2: "中學 S2",
  S3: "中學 S3",
  S4: "中學 S4",
  S5: "中學 S5",
  S6: "中學 S6",
};

type Status = { tone: "ok" | "error"; message: string } | null;

function Stepper({
  label,
  hint,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  hint: string;
  value: number;
  min: number;
  max: number;
  onChange: (next: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="text-sm font-semibold text-[#1e293b]">{label}</p>
        <p className="mt-0.5 text-xs text-[#64748b]">{hint}</p>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={`減少${label}`}
          onClick={() => onChange(clamp(value - 1, min, max))}
          disabled={value <= min}
          className="h-9 w-9 rounded-xl border border-[#e2e8f0] text-lg font-bold text-[#1e293b] transition hover:bg-[#f1f5f9] disabled:opacity-40"
        >
          −
        </button>
        <span className="w-8 text-center text-lg font-extrabold tabular-nums text-[#1e293b]">
          {value}
        </span>
        <button
          type="button"
          aria-label={`增加${label}`}
          onClick={() => onChange(clamp(value + 1, min, max))}
          disabled={value >= max}
          className="h-9 w-9 rounded-xl border border-[#e2e8f0] text-lg font-bold text-[#1e293b] transition hover:bg-[#f1f5f9] disabled:opacity-40"
        >
          +
        </button>
      </div>
    </div>
  );
}

/**
 * 設定表單（原型 §settings 為交互基線）：
 * 年級選擇 + 消滅閾值 stepper（1–10）+ 紅綠燈窗口 stepper（5–10）
 * + 一鍵選字數量 stepper（5–30，語文；phase 12 issue 03）
 * + 判分方式 / 語言唯讀行。clamp 雙側：UI stepper + saveSettings zod（spec B3）；
 * 一鍵選字數量的另一側是 server action 的 isSheetPickCount。
 */
export function SettingsForm({
  initial,
  onUpdateGuidance,
  onUpdateSheetPickCount,
}: {
  initial: UserSettings;
  onUpdateGuidance: (input: {
    settings: {
      grade: string | null;
      masteryThreshold: number;
      lightsWindow: number;
    };
  }) => Promise<{ ok: true; goalId: string | null } | { ok: false; error: string }>;
  onUpdateSheetPickCount: (input: {
    count: number;
  }) => Promise<
    { ok: true } | { ok: false; reason: "unauthorized" | "invalid_count" }
  >;
}) {
  const [grade, setGrade] = useState<string>(initial.grade ?? "");
  const [masteryThreshold, setMasteryThreshold] = useState(initial.masteryThreshold);
  const [lightsWindow, setLightsWindow] = useState(initial.lightsWindow);
  const [sheetPickCount, setSheetPickCount] = useState(initial.sheetPickCount);
  const [status, setStatus] = useState<Status>(null);
  const [pending, startTransition] = useTransition();

  function onSave() {
    setStatus(null);
    startTransition(async () => {
      const result = await onUpdateGuidance({
        settings: {
          grade: grade === "" ? null : grade,
          masteryThreshold,
          lightsWindow,
        },
      });
      if (!result.ok) {
        setStatus({ tone: "error", message: result.error });
        return;
      }
      // 一鍵選字數量只在改過時才存：年級與數學設定已經存好了。
      if (sheetPickCount !== initial.sheetPickCount) {
        const pick = await onUpdateSheetPickCount({ count: sheetPickCount });
        if (!pick.ok) {
          setStatus({
            tone: "error",
            message: "一鍵選字數量沒有儲存，請再按一次「儲存設定」",
          });
          return;
        }
      }
      setStatus({ tone: "ok", message: "已儲存設定" });
    });
  }

  return (
    <div className="rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-sm">
      <div className="py-3">
        <label
          htmlFor="grade"
          className="text-sm font-semibold text-[#1e293b]"
        >
          年級
        </label>
        <p className="mt-0.5 text-xs text-[#64748b]">
          香港學制小學 P1–P6、中學 S1–S6；推薦練習依年級過濾（未設定則不推薦）
        </p>
        <select
          id="grade"
          value={grade}
          onChange={(e) => setGrade(e.target.value)}
          className="mt-2 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 py-2 text-sm text-[#1e293b]"
        >
          <option value="">未設定年級</option>
          {GRADES.map((g) => (
            <option key={g} value={g}>
              {GRADE_LABELS[g] ?? g}
            </option>
          ))}
        </select>
      </div>

      <div className="divide-y divide-[#f1f5f9] border-t border-[#f1f5f9]">
        <Stepper
          label="消滅閾值"
          hint={`連續 ${masteryThreshold} 次正確即標記「消滅」（1–10）`}
          value={masteryThreshold}
          min={1}
          max={10}
          onChange={setMasteryThreshold}
        />
        <Stepper
          label="紅綠燈窗口"
          hint={`軌跡顯示最近 ${lightsWindow} 次作答正誤（5–10）`}
          value={lightsWindow}
          min={5}
          max={10}
          onChange={setLightsWindow}
        />
      </div>

      <div className="divide-y divide-[#f1f5f9] border-t border-[#f1f5f9]">
        <Stepper
          label="一鍵選字數量"
          hint={`語文：列印練習紙按「一鍵選字」時，一次勾選幾個未會的生字詞（${SHEET_PICK_COUNT_MIN}–${SHEET_PICK_COUNT_MAX}）`}
          value={sheetPickCount}
          min={SHEET_PICK_COUNT_MIN}
          max={SHEET_PICK_COUNT_MAX}
          onChange={setSheetPickCount}
        />
      </div>

      <div className="divide-y divide-[#f1f5f9] border-t border-[#f1f5f9]">
        <div className="flex items-center justify-between py-3">
          <p className="text-sm font-semibold text-[#1e293b]">判分方式</p>
          <p className="text-sm text-[#64748b]">自己報 對 / 錯（屏幕作答與紙本批改）</p>
        </div>
        <div className="flex items-center justify-between py-3">
          <p className="text-sm font-semibold text-[#1e293b]">語言</p>
          <p className="text-sm text-[#64748b]">繁體中文</p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#f1f5f9] pt-4">
        <p
          aria-live="polite"
          className={
            status
              ? status.tone === "ok"
                ? "text-sm text-[#166534]"
                : "text-sm text-[#b91c1c]"
              : "text-sm text-transparent"
          }
        >
          {status ? status.message : "　"}
        </p>
        <button
          type="button"
          onClick={onSave}
          disabled={pending}
          className="rounded-xl bg-[#4f46e5] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#4338ca] disabled:opacity-60"
        >
          {pending ? "儲存中…" : "儲存設定"}
        </button>
      </div>
    </div>
  );
}
