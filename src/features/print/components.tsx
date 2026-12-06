"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import QuestionMarkdown from "@/components/question-markdown";

import { createSession, finishSession } from "./actions";
import { PRINT_SESSION_MAX_QUESTIONS } from "./pick";
import type { PrintSessionDetailItem, PrintSessionStatus } from "./queries";

/**
 * 列印詳情客戶端（ticket 02 / FR-30..32 / spec B3/B5/B6/B7）：
 * - 屏幕部分：頁面外殼的操作欄位（顯示全部答案/合訂列印/完成練習，phase 7
 *   issue 03 起由頁面層的 AppHeader 承載）+ 批改進度條 + 逐題卡（題幹/答案
 *   details/批改 對/錯 含改判/單題列印鏈接），兩者皆 print:hidden。
 * - 打印視圖 #print-sheet（hidden print:block）：每題一節 page-break——
 *   題頭（Exam Champion · 第 N/M 題 · 日期）、題幹（QuestionMarkdown，
 *   AD-7 唯一渲染）、虛線大作答區、頁腳「家長批改 □對 □錯 簽名」。
 *   `?only=<ordinal>` 單題打印（進頁自動觸發一次 window.print()；v1 客戶端
 *   打印為用戶拍板，無服務端 PDF）；「📚 合訂列印」以客戶端狀態覆寫 only
 *   過濾、整冊每題一頁打印（spec B3）。
 * - 批改走 markResult（內部先調 practice recordAttempt 唯一判分，AD-8），
 *   成功後 router.refresh() ——紅綠燈/掌握與屏幕自報同源刷新（ticket 02）。
 */

export type PrintDetailProviderProps = {
  session: {
    id: string;
    title: string;
    sessionDate: string;
    status: PrintSessionStatus;
    derivedDone: boolean;
    total: number;
    graded: number;
  };
  items: PrintSessionDetailItem[];
  /** 紅綠燈窗口大小（settings 導出，路由層取好傳入）。 */
  lightsWindow: number;
  /** ?only=<ordinal>：null = 打印全冊。 */
  onlyOrdinal: number | null;
  /** 批改動作由路由層注入 transitions.recordAttempt（單事務寫紅綠燈 + 掌握 + 登記列）。 */
  onGradeItem: (input: {
    sessionId: string;
    questionId: string;
    result: "G" | "R";
  }) => Promise<
    | {
        ok: true;
        streak: number;
        mastered: boolean;
        justMastered: boolean;
        threshold: number;
        sessionDone: boolean;
      }
    | { ok: false; error: string }
  >;
};

/** 紅綠燈窗口單行（G=綠 / R=紅 / 未作答=灰，新→舊；展示用本地小組件）。 */
function LightsRow({
  lights,
  window: size,
}: {
  lights: ("G" | "R")[];
  window: number;
}) {
  const cells = Array.from({ length: size }, (_, i) => lights[i]);
  return (
    <div className="flex items-center gap-1" aria-label="紅綠燈">
      {cells.map((light, i) => (
        <span
          key={i}
          title={light === undefined ? "未作答" : light === "G" ? "對" : "錯"}
          className={`h-3.5 w-3.5 rounded-full border ${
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

/**
 * 列印詳情 provider（phase 7 issue 03 起由頁面層渲染）：持有下列客戶端狀態與
 * 動作，外殼操作行（PrintDetailActions）與屏幕內容（PrintDetailBody）各自
 * 讀取；children 是頁面層傳入的頁面外殼與內容。打印視圖 #print-sheet 仍由
 * provider 渲染在 children 之後、屏幕殼之外（spec B3/B7）。
 */
export function PrintDetailProvider({
  session,
  items,
  lightsWindow,
  onlyOrdinal,
  onGradeItem,
  children,
}: PrintDetailProviderProps & { children: ReactNode }) {
  const router = useRouter();
  const [showAll, setShowAll] = useState(false);
  const [printAll, setPrintAll] = useState(false);
  const [pendingQuestion, setPendingQuestion] = useState<string | null>(null);
  const [isFinishing, setIsFinishing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const done = session.status === "done" || session.derivedDone;
  const progressPct =
    session.total === 0
      ? 0
      : Math.round((session.graded / session.total) * 100);

  // ?only= 進頁自動單題打印一次；之後由屏幕按鈕手動觸發（僅首掛載執行）。
  useEffect(() => {
    if (onlyOrdinal !== null) {
      window.print();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 「合訂列印」從單題模式切回全冊：等重渲染完成（sheet 已展開全冊）再打印。
  useEffect(() => {
    if (printAll) {
      window.print();
    }
  }, [printAll]);

  const sheetItems = useMemo(
    () =>
      onlyOrdinal !== null && !printAll
        ? items.filter((i) => i.ordinal === onlyOrdinal)
        : items,
    [items, onlyOrdinal, printAll],
  );

  const printAllNow = () => {
    setError(null);
    if (onlyOrdinal !== null && !printAll) {
      setPrintAll(true);
    } else {
      window.print();
    }
  };

  const grade = (questionId: string, result: "G" | "R") => {
    if (pendingQuestion) return;
    setPendingQuestion(questionId);
    setError(null);
    void (async () => {
      const outcome = await onGradeItem({
        sessionId: session.id,
        questionId,
        result,
      });
      setPendingQuestion(null);
      if (!outcome.ok) {
        setError(outcome.error);
        return;
      }
      router.refresh();
    })();
  };

  const finish = () => {
    if (isFinishing) return;
    setIsFinishing(true);
    setError(null);
    void (async () => {
      const outcome = await finishSession({ sessionId: session.id });
      setIsFinishing(false);
      if (!outcome.ok) {
        setError(outcome.error);
        return;
      }
      router.refresh();
    })();
  };

  const toggleShowAll = () => setShowAll((v) => !v);

  const value: PrintDetailContextValue = {
    session,
    items,
    lightsWindow,
    showAll,
    toggleShowAll,
    printAllNow,
    finish,
    isFinishing,
    done,
    error,
    pendingQuestion,
    grade,
    progressPct,
  };

  return (
    <PrintDetailContext.Provider value={value}>
      {children}
      {/* 打印視圖（屏幕隱藏、@media print 僅渲染 #print-sheet，spec B3/B7） */}
      <div id="print-sheet" className="hidden print:block">
        {sheetItems.map((item, index) => (
          <PrintSheetSection
            key={item.questionId}
            item={item}
            total={items.length}
            sessionDate={session.sessionDate}
            isLast={index === sheetItems.length - 1}
          />
        ))}
      </div>
    </PrintDetailContext.Provider>
  );
}

/** provider 共享的狀態與動作（phase 7 issue 03）。 */
type PrintDetailContextValue = {
  session: PrintDetailProviderProps["session"];
  items: PrintSessionDetailItem[];
  lightsWindow: number;
  showAll: boolean;
  toggleShowAll: () => void;
  printAllNow: () => void;
  finish: () => void;
  isFinishing: boolean;
  done: boolean;
  error: string | null;
  pendingQuestion: string | null;
  grade: (questionId: string, result: "G" | "R") => void;
  progressPct: number;
};

const PrintDetailContext = createContext<PrintDetailContextValue | null>(null);

function usePrintDetail(): PrintDetailContextValue {
  const value = useContext(PrintDetailContext);
  if (!value) {
    throw new Error("PrintDetailActions / PrintDetailBody 須在 PrintDetailProvider 內");
  }
  return value;
}

/** 外殼操作欄位：顯示全部答案 / 合訂列印 / 完成練習（頁面層放進頁面外殼）。 */
export function PrintDetailActions() {
  const { showAll, toggleShowAll, printAllNow, finish, isFinishing, done } =
    usePrintDetail();

  return (
    <>
      <button
        type="button"
        onClick={toggleShowAll}
        className="rounded-xl border border-[#e2e8f0] bg-white px-3 py-1.5 text-xs font-semibold text-[#64748b] transition hover:border-[#cbd5e1] hover:text-[#1e293b]"
      >
        {showAll ? "🙈 收起全部答案" : "👁️ 顯示全部答案"}
      </button>
      <button
        type="button"
        onClick={printAllNow}
        title="打印整份練習（每題一頁）"
        className="rounded-xl bg-[#4f46e5] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#4338ca]"
      >
        📚 合訂列印
      </button>
      {done ? (
        <span className="inline-flex items-center rounded-full bg-[#dcfce7] px-3 py-1.5 text-xs font-semibold text-[#166534]">
          ✓ 已完成
        </span>
      ) : (
        <button
          type="button"
          onClick={finish}
          disabled={isFinishing}
          title="標記本練習為已完成"
          className="rounded-xl bg-[#047857] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#059669] disabled:opacity-50"
        >
          {isFinishing ? "處理中…" : "完成練習"}
        </button>
      )}
    </>
  );
}

/** 屏幕內容（頁面外殼之下）：批改進度 + 逐題卡。 */
export function PrintDetailBody() {
  const {
    session,
    items,
    lightsWindow,
    showAll,
    pendingQuestion,
    grade,
    error,
    progressPct,
  } = usePrintDetail();

  return (
    <main className="mx-auto max-w-4xl space-y-4 px-6 py-6">
      {/* 批改進度（ticket 02：答完題數/進度條） */}
      <section className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between text-sm font-bold text-[#1e293b]">
          <span>家長批改進度</span>
          <span className="text-[#64748b]">
            已批改 {session.graded} / {session.total}
          </span>
        </div>
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-emerald-400 transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        {error ? (
          <p className="mt-3 text-xs font-semibold text-[#b91c1c]">{error}</p>
        ) : null}
      </section>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#cbd5e1] bg-white/60 p-10 text-center text-sm text-[#64748b]">
          這份練習還沒有題目。
        </div>
      ) : (
        <ul className="space-y-4">
          {items.map((item) => (
            <PrintQuestionCard
              key={item.questionId}
              sessionId={session.id}
              item={item}
              total={items.length}
              lightsWindow={lightsWindow}
              showAll={showAll}
              pending={pendingQuestion === item.questionId}
              disabled={pendingQuestion !== null}
              onGrade={grade}
            />
          ))}
        </ul>
      )}
    </main>
  );
}

/** 屏幕題目卡（FR-31）：序號/標籤/題幹/答案 details/批改/單題列印鏈接。 */
function PrintQuestionCard({
  sessionId,
  item,
  total,
  lightsWindow,
  showAll,
  pending,
  disabled,
  onGrade,
}: {
  sessionId: string;
  item: PrintSessionDetailItem;
  total: number;
  lightsWindow: number;
  showAll: boolean;
  pending: boolean;
  disabled: boolean;
  onGrade: (questionId: string, result: "G" | "R") => void;
}) {
  return (
    <li className="rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-sm">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-extrabold text-[#1e293b]">
          <span className="mr-2 inline-flex items-center rounded-full bg-[#eef2ff] px-2.5 py-0.5 text-xs font-bold text-[#4f46e5]">
            第 {item.ordinal} / {total} 題
          </span>
          {item.title}
        </h2>
        {item.result ? (
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              item.result === "G"
                ? "bg-[#dcfce7] text-[#166534]"
                : "bg-[#ffe4e6] text-[#9f1239]"
            }`}
          >
            已批改：{item.result === "G" ? "對" : "錯"}（可改判）
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full bg-[#f1f5f9] px-2.5 py-0.5 text-xs font-semibold text-[#64748b]">
            未批改
          </span>
        )}
      </div>

      {item.tags.length > 0 ? (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {item.tags.map((tag) => (
            <span
              key={tag.id}
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                tag.kind === "grade"
                  ? "bg-[#dbeafe] text-[#1e40af]"
                  : "bg-[#f1f5f9] text-[#475569]"
              }`}
            >
              {tag.name}
            </span>
          ))}
        </div>
      ) : null}

      {/* 題幹（AD-7：QuestionMarkdown 唯一渲染） */}
      <QuestionMarkdown markdown={item.bodyMd} />

      {/* 答案/解析 details（spec B5：逐題折疊 + 顯示全部答案總開關） */}
      <details
        open={showAll}
        className="mt-4 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4"
      >
        <summary className="cursor-pointer text-sm font-bold text-[#1e293b]">
          答案與解析
        </summary>
        <div className="mt-3 border-t border-[#f1f5f9] pt-3">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#94a3b8]">
            答案
          </p>
          <QuestionMarkdown markdown={item.answerMd} />
          {item.analysisMd ? (
            <>
              <p className="mb-2 mt-4 text-xs font-bold uppercase tracking-wide text-[#94a3b8]">
                解析
              </p>
              <QuestionMarkdown markdown={item.analysisMd} />
            </>
          ) : null}
        </div>
      </details>

      {/* 紅綠燈/掌握（practice 唯一推導；批改後 router.refresh 同源刷新） */}
      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-[#64748b]">
        <LightsRow lights={item.lights} window={lightsWindow} />
        {item.mastered ? (
          <span className="font-semibold text-[#166534]">已消滅</span>
        ) : (
          <span className="font-semibold text-[#1e293b]">
            連對 {item.streak} 次
          </span>
        )}
      </div>

      {/* 批改（FR-32：對/錯 含改判）+ 單題列印（spec B3 ?only=ordinal） */}
      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_auto]">
        <button
          type="button"
          onClick={() => onGrade(item.questionId, "G")}
          disabled={disabled}
          className={`rounded-xl py-2.5 text-sm font-extrabold text-white transition disabled:opacity-50 ${
            item.result === "G"
              ? "bg-[#065f46] hover:bg-[#047857]"
              : "bg-[#047857] hover:bg-[#059669]"
          }`}
        >
          {pending ? "…" : "對"}
        </button>
        <button
          type="button"
          onClick={() => onGrade(item.questionId, "R")}
          disabled={disabled}
          className={`rounded-xl py-2.5 text-sm font-extrabold text-white transition disabled:opacity-50 ${
            item.result === "R"
              ? "bg-[#be123c] hover:bg-[#e11d48]"
              : "bg-[#e11d48] hover:bg-[#f43f5e]"
          }`}
        >
          {pending ? "…" : "錯"}
        </button>
        <Link
          href={`/math/print/${sessionId}?only=${item.ordinal}`}
          title="打印這一題（A4 單頁）"
          className="rounded-xl border border-[#e2e8f0] bg-white px-4 py-2.5 text-center text-sm font-bold text-[#475569] transition hover:border-[#4f46e5] hover:text-[#4f46e5]"
        >
          📄 第 {item.ordinal} 題列印
        </Link>
      </div>
    </li>
  );
}

/**
 * 打印單題節（spec B3/B7）：每題獨立一頁（break-after-page，末題除外）；
 * 題頭（Exam Champion · 第 N/M 題 · 日期）→ 題幹 → 虛線大作答區 →
 * 頁腳「家長批改 □對 □錯 簽名」。
 */
function PrintSheetSection({
  item,
  total,
  sessionDate,
  isLast,
}: {
  item: PrintSessionDetailItem;
  total: number;
  sessionDate: string;
  isLast: boolean;
}) {
  return (
    <section
      className={
        isLast ? "px-2 py-2" : "break-after-page px-2 py-2"
      }
    >
      <div className="mb-4 flex items-center justify-between border-b border-slate-400 pb-2 text-xs font-semibold text-slate-700">
        <span>Exam Champion</span>
        <span>
          第 {item.ordinal} / {total} 題
        </span>
        <span>{sessionDate}</span>
      </div>

      <h2 className="mb-2 text-base font-bold text-slate-900">{item.title}</h2>

      {/* 題幹（AD-7：打印面同樣只經 QuestionMarkdown） */}
      <QuestionMarkdown markdown={item.bodyMd} />

      {/* 大作答區（A4 友好：虛線框 + 大留白） */}
      <div
        aria-hidden="true"
        className="mt-6 min-h-[380px] rounded-md border-2 border-dashed border-slate-400"
      />

      <div className="mt-5 flex items-center justify-between border-t border-slate-400 pt-2 text-sm font-semibold text-slate-800">
        <span>家長批改　□ 對　□ 錯</span>
        <span>簽名：＿＿＿＿＿＿＿＿</span>
      </div>
    </section>
  );
}

/**
 * 題庫單題一鍵列印（ticket 03 / FR-29 入口② / spec B2）：createSession([單題])
 * → 跳詳情頁。由 /bank 路由以 render slot 注入 BankQuestionList（AD-11：
 * bank 不 import print，組合歸路由層，同 AddToBookButton 模式）。
 */
export function QuickPrintButton({
  questionId,
  label = "🖨️ 列印",
  primary = false,
}: {
  questionId: string;
  label?: string;
  /** 主動作樣式：全寬實心（phase 11 起學習本詳情欄以列印為主）。 */
  primary?: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const print = () => {
    if (pending) return;
    setPending(true);
    setError(null);
    void (async () => {
      const result = await createSession({ questionIds: [questionId] });
      if (result.ok) {
        router.push(`/math/print/${result.sessionId}`);
      } else {
        setPending(false);
        setError(result.error);
      }
    })();
  };

  return (
    <span
      className={`inline-flex flex-col gap-0.5 ${
        primary ? "w-full" : "items-end"
      }`}
    >
      <button
        type="button"
        onClick={print}
        disabled={pending}
        title="生成單題列印練習"
        className={
          primary
            ? "w-full rounded-xl bg-[#4f46e5] py-3 text-center text-sm font-bold text-white transition hover:bg-[#4338ca] disabled:opacity-50"
            : "rounded-full border border-[#e2e8f0] bg-white px-3 py-1 text-xs font-medium text-[#475569] transition hover:border-[#4f46e5] hover:text-[#4f46e5] disabled:opacity-50"
        }
      >
        {pending ? "生成中…" : label}
      </button>
      {error ? (
        <span className="text-[10px] text-[#b91c1c]">{error}</span>
      ) : null}
    </span>
  );
}

/** 選題器清單項：路由層由 book.getBookQuestions（默認本）組裝傳入（AD-11）。 */
export type PrintPickerItem = {
  questionId: string;
  title: string;
  mastered: boolean;
  available: boolean;
};

/**
 * /print 頁選題器（ticket 03 / FR-29 入口③ / spec B2）：手動勾選清單 +
 * 「全選未掌握」快選（未掌握 = book 條目的 mastered=false 口徑，與 /book
 * 篩選一致）→ createSession(勾選) → 跳詳情頁。
 */
export function PrintQuestionPicker({ items }: { items: PrintPickerItem[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectable = items.filter((i) => i.available);
  const unmastered = selectable.filter((i) => !i.mastered);

  const toggle = (questionId: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(questionId)) {
        next.delete(questionId);
      } else {
        next.add(questionId);
      }
      return next;
    });
  };

  // 封頂 100（phase 11）：再多 createSession 會拒收。
  const selectableUnmastered = unmastered.slice(0, PRINT_SESSION_MAX_QUESTIONS);

  const selectUnmastered = () => {
    setSelected(
      new Set(selectableUnmastered.map((i) => i.questionId)),
    );
  };

  const create = () => {
    if (pending || selected.size === 0) return;
    setPending(true);
    setError(null);
    void (async () => {
      const result = await createSession({ questionIds: [...selected] });
      setPending(false);
      if (result.ok) {
        setSelected(new Set());
        router.push(`/math/print/${result.sessionId}`);
      } else {
        setError(result.error);
      }
    })();
  };

  return (
    <section className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-extrabold text-[#1e293b]">選題生成列印練習</h2>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={selectUnmastered}
            disabled={pending || unmastered.length === 0}
            title={
              unmastered.length > PRINT_SESSION_MAX_QUESTIONS
                ? `一次最多 ${PRINT_SESSION_MAX_QUESTIONS} 題，依序勾選前 ${PRINT_SESSION_MAX_QUESTIONS} 題`
                : "勾選學習本中所有未消滅的題"
            }
            className="rounded-xl border border-[#e2e8f0] bg-white px-3 py-1.5 text-xs font-semibold text-[#475569] transition hover:border-[#4f46e5] hover:text-[#4f46e5] disabled:opacity-50"
          >
            全選未掌握（{selectableUnmastered.length}）
          </button>
          <button
            type="button"
            onClick={() => setSelected(new Set())}
            disabled={pending || selected.size === 0}
            className="rounded-xl border border-[#e2e8f0] bg-white px-3 py-1.5 text-xs font-semibold text-[#64748b] transition hover:border-[#cbd5e1] hover:text-[#1e293b] disabled:opacity-50"
          >
            清空
          </button>
          <button
            type="button"
            onClick={create}
            disabled={pending || selected.size === 0}
            className="rounded-xl bg-[#4f46e5] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#4338ca] disabled:opacity-50"
          >
            {pending
              ? "生成中…"
              : selected.size > 0
                ? `🖨️ 生成列印練習（${selected.size}）`
                : "🖨️ 生成列印練習"}
          </button>
        </div>
      </div>
      {error ? (
        <p className="mt-3 text-xs font-semibold text-[#b91c1c]">{error}</p>
      ) : null}

      {items.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-[#cbd5e1] bg-[#f8fafc] p-4 text-center text-sm text-[#64748b]">
          學習本還是空的——先去題庫導入題目，再回來選題列印。
        </p>
      ) : (
        <ul className="mt-4 max-h-72 space-y-1.5 overflow-y-auto pr-1">
          {items.map((item) => (
            <li key={item.questionId} className="flex items-start gap-2">
              <input
                type="checkbox"
                disabled={!item.available}
                checked={selected.has(item.questionId)}
                onChange={() => toggle(item.questionId)}
                className="mt-0.5 h-4 w-4 accent-[#4f46e5]"
              />
              <span
                className={`min-w-0 flex-1 truncate text-sm ${
                  item.available ? "text-[#1e293b]" : "text-[#94a3b8]"
                }`}
              >
                {item.title}
              </span>
              {item.mastered ? (
                <span className="shrink-0 inline-flex items-center rounded-full bg-[#dcfce7] px-2 py-0.5 text-xs font-semibold text-[#166534]">
                  已消滅
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
