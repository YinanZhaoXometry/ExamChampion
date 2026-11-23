"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";

import QuestionMarkdown from "@/components/question-markdown";

// 客戶端組件直接 import client-safe 葉模塊（同 settings 約定，barrel 會帶入 db）：
// actions 經 "use server" 變為 server 引用；type import 編譯期擦除。
import {
  DEFAULT_STRATEGY,
  STRATEGY_DESCRIPTIONS,
  STRATEGY_LABELS,
  type StrategyKey,
} from "@/features/practice/constants";
import { generateForQuestion } from "@/features/practice/actions/generate-for-question";
import type { Light } from "@/features/practice/queries";
import type { QuestionVariantRecord } from "@/features/practice/queries";
import type {
  RecordAttemptInput,
  RecordAttemptResult,
} from "@/features/practice/actions/record-attempt";

/**
 * 練習作答自報閉環（票 04 / FR-26..28 / spec B9）：
 * 策略選擇（三卡，默認同類變式）→ 變式題卡（QuestionMarkdown + 策略 pill）
 * →「對答案」展開答案解析 → 自報 對/錯 → recordAttempt 唯一寫入口
 * （AD-8）→ toast（streak/threshold 進度或「已消滅」）→「再來一道變式」
 * （spec B10 池輪換）/「返回」。側欄小卡顯示母題紅綠燈與連對進度。
 */

export type PracticeClientProps = {
  question: {
    id: string;
    title: string;
    bodyMd: string;
    answerMd: string;
    analysisMd: string | null;
  };
  streak: number;
  mastered: boolean;
  /** 紅綠燈窗口（新→舊），由服務端 getRecentLights 推導。 */
  lights: Light[];
  threshold: number;
  lightsWindow: number;
  /**
   * 判分動作由路由層注入（AD-11 / spec B2 ①）：頁面傳組合好的
   * recordAttemptAction（recordAttempt + 推薦快照重算第二動作），
   * 本組件不感知 goals——無 feature 反向 import 邊。
   */
  recordAttemptAction: (
    input: RecordAttemptInput,
  ) => Promise<RecordAttemptResult>;
};

type Toast = { kind: "success" | "error" | "info"; text: string } | null;

function LightsRow({ lights, window: size }: { lights: Light[]; window: number }) {
  const cells = Array.from({ length: size }, (_, i) => lights[i]);
  return (
    <div className="flex items-center gap-1.5" aria-label="母題紅綠燈">
      {cells.map((light, i) => (
        <span
          key={i}
          title={light === undefined ? "未作答" : light === "G" ? "對" : "錯"}
          className={`h-4 w-4 rounded-full border ${
            light === "G"
              ? "border-emerald-500 bg-emerald-400"
              : light === "R"
                ? "border-rose-500 bg-rose-400"
                : "border-slate-200 bg-slate-100"
          }`}
        />
      ))}
    </div>
  );
}

export function PracticeClient({
  question,
  streak: initialStreak,
  mastered: initialMastered,
  lights: initialLights,
  threshold,
  lightsWindow,
  recordAttemptAction,
}: PracticeClientProps) {
  const [strategy, setStrategy] = useState<StrategyKey>(DEFAULT_STRATEGY);
  const [variant, setVariant] = useState<QuestionVariantRecord | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [reported, setReported] = useState(false);
  const [streak, setStreak] = useState(initialStreak);
  const [mastered, setMastered] = useState(initialMastered);
  const [cleared, setCleared] = useState(initialMastered);
  const [lights, setLights] = useState<Light[]>(initialLights);
  const [toast, setToast] = useState<Toast>(null);
  const [isGenerating, startGenerating] = useTransition();
  const [isReporting, startReporting] = useTransition();
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((next: Toast, ms?: number) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(next);
    if (next && ms) {
      toastTimer.current = setTimeout(() => setToast(null), ms);
    }
  }, []);
  useEffect(() => () => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
  }, []);

  const generate = useCallback(
    (next: StrategyKey) => {
      startGenerating(() => {
        void (async () => {
          setRevealed(false);
          setReported(false);
          const result = await generateForQuestion({
            questionId: question.id,
            strategy: next,
          });
          if (result.ok) {
            setVariant(result.variant);
            if (result.reused) {
              showToast({ kind: "info", text: "已從練過的變式中輪換一道" }, 2500);
            }
          } else {
            setVariant(null);
            showToast({ kind: "error", text: result.error });
          }
        })();
      });
    },
    [question.id, showToast],
  );

  // 進頁即出題（母題無變式時 generateForQuestion 內部先生成，spec B9）。
  useEffect(() => {
    generate(DEFAULT_STRATEGY);
    // 僅首掛載出題；策略切換由卡片 onClick 觸發。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const report = (result: "G" | "R") => {
    if (!variant) return;
    startReporting(() => {
      void (async () => {
        const outcome = await recordAttemptAction({
          questionId: question.id,
          variantId: variant.id,
          result,
          source: "screen",
        });
        if (!outcome.ok) {
          showToast({ kind: "error", text: outcome.error });
          return;
        }
        setStreak(outcome.streak);
        setMastered(outcome.mastered);
        setLights((prev) => [result, ...prev].slice(0, lightsWindow));
        setReported(true);
        if (outcome.justMastered) {
          setCleared(true);
          showToast(
            {
              kind: "success",
              text: `已消滅！連續 ${outcome.threshold} 次答對，這題畢業了`,
            },
            5000,
          );
        } else if (result === "G") {
          showToast(
            {
              kind: "success",
              text: `答對！連對 ${outcome.streak}/${outcome.threshold} 次`,
            },
            3000,
          );
        } else {
          setStreak(0);
          showToast({ kind: "error", text: "答錯了，連對歸零，再練一道" }, 3000);
        }
      })();
    });
  };

  return (
    <div className="mx-auto min-h-screen w-full max-w-6xl bg-[#f6f7fb] px-6 py-10">
      {toast && (
        <div
          role="status"
          className={`fixed left-1/2 top-6 z-50 -translate-x-1/2 rounded-xl px-5 py-3 text-sm font-semibold shadow-lg ${
            toast.kind === "success"
              ? "bg-emerald-600 text-white"
              : toast.kind === "error"
                ? "bg-rose-600 text-white"
                : "bg-slate-800 text-white"
          }`}
        >
          {toast.text}
        </div>
      )}

      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#94a3b8]">
            單題死磕
          </p>
          <h1 className="text-2xl font-extrabold text-[#1e293b]">
            {question.title}
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-[1fr_280px]">
        {/* 主操作區（FR-26） */}
        <section>
          {/* 策略選擇三卡（FR-22），默認同類變式 */}
          <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {(Object.keys(STRATEGY_LABELS) as StrategyKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setStrategy(key);
                  generate(key);
                }}
                disabled={isGenerating}
                className={`rounded-xl border p-3 text-left transition disabled:opacity-50 ${
                  strategy === key
                    ? "border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <p className="text-sm font-bold text-[#1e293b]">
                  {STRATEGY_LABELS[key]}
                </p>
                <p className="mt-1 text-xs leading-snug text-[#64748b]">
                  {STRATEGY_DESCRIPTIONS[key]}
                </p>
              </button>
            ))}
          </div>

          {/* 變式題卡 */}
          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            {isGenerating && (
              <p className="py-16 text-center text-sm font-semibold text-slate-400">
                AI 出題中……
              </p>
            )}
            {!isGenerating && !variant && (
              <div className="py-16 text-center">
                <p className="mb-3 text-sm text-slate-500">還沒有可練的變式題</p>
                <button
                  type="button"
                  onClick={() => generate(strategy)}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500"
                >
                  重試出題
                </button>
              </div>
            )}
            {!isGenerating && variant && (
              <>
                <div className="mb-3 flex items-center gap-2">
                  <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-700">
                    {STRATEGY_LABELS[variant.strategy as StrategyKey]}
                  </span>
                  <span className="text-xs text-[#94a3b8]">變式題</span>
                </div>
                <QuestionMarkdown markdown={variant.bodyMd} />

                {/* 對答案（FR-27 展開答案與解析） */}
                {!revealed ? (
                  <button
                    type="button"
                    onClick={() => setRevealed(true)}
                    className="mt-6 w-full rounded-xl border border-indigo-200 bg-indigo-50 py-3 text-sm font-bold text-indigo-700 transition hover:bg-indigo-100"
                  >
                    對答案
                  </button>
                ) : (
                  <div className="mt-6 border-t border-slate-100 pt-4">
                    <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#94a3b8]">
                      答案
                    </p>
                    <QuestionMarkdown markdown={variant.answerMd} />
                    {variant.analysisMd && (
                      <>
                        <p className="mb-2 mt-4 text-xs font-bold uppercase tracking-wide text-[#94a3b8]">
                          解析
                        </p>
                        <QuestionMarkdown markdown={variant.analysisMd} />
                      </>
                    )}
                  </div>
                )}

                {/* 自報 對/錯 大按鈕（FR-27，recordAttempt 唯一入口） */}
                {revealed && !reported && (
                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => report("G")}
                      disabled={isReporting}
                      className="rounded-xl bg-emerald-600 py-4 text-base font-extrabold text-white transition hover:bg-emerald-500 disabled:opacity-50"
                    >
                      對
                    </button>
                    <button
                      type="button"
                      onClick={() => report("R")}
                      disabled={isReporting}
                      className="rounded-xl bg-rose-600 py-4 text-base font-extrabold text-white transition hover:bg-rose-500 disabled:opacity-50"
                    >
                      錯
                    </button>
                  </div>
                )}
              </>
            )}
          </article>

          {/* 自報後：再來一道變式 / 返回 */}
          {reported && (
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => generate(strategy)}
                disabled={isGenerating}
                className="rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white transition hover:bg-indigo-500 disabled:opacity-50"
              >
                再來一道變式
              </button>
              <button
                type="button"
                onClick={() => history.back()}
                className="rounded-xl border border-slate-200 bg-white py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
              >
                返回
              </button>
            </div>
          )}
        </section>

        {/* 側欄：母題紅綠燈小卡 */}
        <aside className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="mb-3 text-xs font-bold uppercase tracking-wide text-[#94a3b8]">
              母題紅綠燈
            </p>
            <LightsRow lights={lights} window={lightsWindow} />
            <p className="mt-2 text-xs text-[#94a3b8]">
              最近 {lightsWindow} 次作答（新→舊）
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="mb-3 text-xs font-bold uppercase tracking-wide text-[#94a3b8]">
              連對進度
            </p>
            {cleared || mastered ? (
              <p className="text-sm font-extrabold text-emerald-600">
                已消滅{cleared && !mastered ? "（剛剛）" : ""}
              </p>
            ) : (
              <>
                <div className="mb-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-emerald-400 transition-all"
                    style={{
                      width: `${Math.min(100, (streak / threshold) * 100)}%`,
                    }}
                  />
                </div>
                <p className="text-sm font-semibold text-[#1e293b]">
                  {streak} / {threshold}
                </p>
              </>
            )}
            <p className="mt-2 text-xs text-[#94a3b8]">
              連續 {threshold} 次答對即消滅；答錯歸零
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
