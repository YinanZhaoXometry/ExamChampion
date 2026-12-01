"use client";

import { useState, useSyncExternalStore, useTransition } from "react";

import type { ExamGoal } from "@/features/goals/queries";

type GoalGuidanceAction = (input: {
  goal:
    | {
        op: "save";
        goalId?: string | null;
        name: string;
        date: string;
        goalTopics?: string[];
      }
    | { op: "delete"; goalId: string }
    | { op: "pinRecent"; goalId: string };
}) => Promise<
  { ok: true; goalId: string | null } | { ok: false; error: string }
>;

/**
 * 倒計時在**客戶端**算（spec B4 / FR-8）：目標日為日期語義，
 * 把 'YYYY-MM-DD' 拆年月日構造本地零點，與今天本地零點相減——無時區偏移。
 * 掛載後才計算（服務端與客戶端時區可能不同），掛載前顯示佔位。
 */
function daysUntil(dateStr: string): number | null {
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
  const [y, m, d] = parts as [number, number, number];
  const goal = new Date(y, m - 1, d);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((goal.getTime() - today.getTime()) / 86400000);
}

function countdownText(dateStr: string): string {
  const days = daysUntil(dateStr);
  if (days === null) return dateStr;
  if (days > 0) return `還有 ${days} 天`;
  if (days === 0) return "就是今天";
  return `已過 ${-days} 天`;
}

const noopSubscribe = () => () => {};

/**
 * 首頁 hero 的大數字剩餘天數（客戶端計算，見 spec B4）。
 * useSyncExternalStore：服務端快照返回 null（佔位）、水合後取客戶端本地快照——
 * 免 setState-in-effect，亦避免服務端/客戶端時區不同的水合錯位。
 */
export function useDaysUntil(dateStr: string | null | undefined): number | null {
  return useSyncExternalStore(
    noopSubscribe,
    () => (dateStr ? daysUntil(dateStr) : null),
    () => null,
  );
}

const cardBase =
  "rounded-2xl border border-[#e2e8f0] bg-white p-5 text-left shadow-sm";
const chipBase =
  "inline-block rounded-full bg-[#eef2ff] px-2.5 py-0.5 text-xs font-medium text-[#4f46e5]";
const smallBtn =
  "rounded-xl border border-[#e2e8f0] px-3 py-1.5 text-xs font-semibold text-[#334155] transition hover:bg-[#f1f5f9] disabled:opacity-50";
const dangerBtn =
  "rounded-xl border border-[#fef2f2] px-3 py-1.5 text-xs font-semibold text-[#b91c1c] transition hover:bg-[#fef2f2] disabled:opacity-50";

/** 新增 / 編輯目標的彈窗表單（FR-7：名稱 + 日期 + 考點標籤多選，標籤可選）。 */
function GoalForm({
  goal,
  tags,
  onClose,
  onSaved,
  onUpdateGuidance,
}: {
  goal: ExamGoal | null;
  tags: string[];
  onClose: () => void;
  onSaved: (message: string) => void;
  onUpdateGuidance: GoalGuidanceAction;
}) {
  const [name, setName] = useState(goal?.name ?? "");
  const [date, setDate] = useState(goal?.date ?? "");
  const [topics, setTopics] = useState<string[]>(goal?.goalTopics ?? []);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function toggleTopic(tag: string) {
    setTopics((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  }

  function submit() {
    setError(null);
    startTransition(async () => {
      const result = await onUpdateGuidance({
        goal: {
          op: "save",
          goalId: goal ? goal.id : null,
          name,
          date,
          goalTopics: topics,
        },
      });
      if (result.ok) {
        onSaved(goal ? "已更新目標" : "已建立目標");
        onClose();
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h3 className="text-lg font-extrabold text-[#1e293b]">
          {goal ? "編輯目標" : "新增目標"}
        </h3>

        <label htmlFor="goal-name" className="mt-4 block text-sm font-semibold text-[#1e293b]">
          目標名稱
        </label>
        <input
          id="goal-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="例如：全港小學數學挑戰賽"
          className="mt-1 w-full rounded-lg border border-[#e2e8f0] px-3 py-2 text-sm text-[#1e293b]"
        />

        <label htmlFor="goal-date" className="mt-4 block text-sm font-semibold text-[#1e293b]">
          目標日期
        </label>
        <input
          id="goal-date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="mt-1 w-full rounded-lg border border-[#e2e8f0] px-3 py-2 text-sm text-[#1e293b]"
        />

        <p className="mt-4 text-sm font-semibold text-[#1e293b]">
          考點標籤（可選，{tags.length > 0 ? "勾選該考試涉及的考點" : "題庫暫無標籤"}）
        </p>
        <div className="mt-2 flex max-h-40 flex-wrap gap-2 overflow-y-auto">
          {tags.length === 0 ? (
            <p className="text-xs text-[#94a3b8]">題庫標籤由管理端維護，暫無可選項。</p>
          ) : (
            tags.map((tag) => {
              const active = topics.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTopic(tag)}
                  aria-pressed={active}
                  className={`${chipBase} ${active ? "" : "bg-[#f1f5f9] text-[#475569]"}`}
                >
                  {tag}
                </button>
              );
            })
          )}
        </div>

        {error && <p className="mt-3 text-sm text-[#b91c1c]">{error}</p>}

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className={smallBtn}>
            取消
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={pending || name.trim() === "" || date === ""}
            className="rounded-xl bg-[#4f46e5] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#4338ca] disabled:opacity-50"
          >
            {pending ? "儲存中…" : goal ? "儲存變更" : "建立目標"}
          </button>
        </div>
      </div>
    </div>
  );
}

/** 目標管理列表（FR-7 多目標；首頁只突出最近一個，其餘可查看/管理）。 */
export function GoalManager({
  goals,
  tags,
  onUpdateGuidance,
}: {
  goals: ExamGoal[];
  tags: string[];
  /** 由路由層注入 transitions.updateGuidance，統一覆蓋新增/編輯/刪除/設為最近。 */
  onUpdateGuidance: GoalGuidanceAction;
}) {
  const [editing, setEditing] = useState<ExamGoal | "new" | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function runAction(action: () => Promise<{ ok: boolean; error?: string }>, done: string) {
    setNotice(null);
    startTransition(async () => {
      const result = await action();
      if (result.ok) setNotice(done);
      else setNotice(result.error ?? "操作失敗");
    });
  }

  return (
    <section className="mt-8">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-extrabold text-[#1e293b]">目標管理</h2>
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="rounded-xl bg-[#4f46e5] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#4338ca]"
        >
          新增目標
        </button>
      </div>

      {notice && <p className="mt-2 text-sm text-[#166534]">{notice}</p>}

      {goals.length === 0 ? (
        <div className={`${cardBase} mt-4 text-center`}>
          <p className="text-sm text-[#64748b]">
            還沒有考試目標——建立一個，首頁會開始倒計時（FR-7/8）。
          </p>
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {goals.map((goal) => (
            <li key={goal.id} className={cardBase}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-[#1e293b]">
                    {goal.name}
                    {goal.isRecent && (
                      <span className={`${chipBase} ml-2`}>最近目標</span>
                    )}
                  </p>
                  <p className="mt-1 text-xs text-[#64748b]">
                    {goal.date} · {countdownText(goal.date)}
                  </p>
                  {goal.goalTopics.length > 0 && (
                    <p className="mt-2 flex flex-wrap gap-1.5">
                      {goal.goalTopics.map((t) => (
                        <span key={t} className={chipBase}>
                          {t}
                        </span>
                      ))}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {!goal.isRecent && (
                    <button
                      type="button"
                      className={smallBtn}
                      disabled={pending}
                      onClick={() =>
                        runAction(
                          () =>
                            onUpdateGuidance({
                              goal: { op: "pinRecent", goalId: goal.id },
                            }),
                          "已設為最近目標",
                        )
                      }
                    >
                      設為最近
                    </button>
                  )}
                  <button
                    type="button"
                    className={smallBtn}
                    onClick={() => setEditing(goal)}
                  >
                    編輯
                  </button>
                  <button
                    type="button"
                    className={dangerBtn}
                    disabled={pending}
                    onClick={() => {
                      if (!window.confirm(`確定刪除「${goal.name}」？`)) return;
                      runAction(
                        () =>
                          onUpdateGuidance({
                            goal: { op: "delete", goalId: goal.id },
                          }),
                        "已刪除目標",
                      );
                    }}
                  >
                    刪除
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing !== null && (
        <GoalForm
          goal={editing === "new" ? null : editing}
          tags={tags}
          onClose={() => setEditing(null)}
          onSaved={setNotice}
          onUpdateGuidance={onUpdateGuidance}
        />
      )}
    </section>
  );
}

/**
 * 目標 hero（B7 / FR-8）：最近目標的大數字倒計時 + 次近目標 chip。
 * 天數由客戶端計算（B4），掛載前顯示佔位避免時區不一致的水合錯位。
 */
export function GoalHero({
  recent,
  next,
}: {
  recent: ExamGoal | null;
  next: ExamGoal | null;
}) {
  const days = useDaysUntil(recent?.date);

  return (
    <section className="rounded-2xl border border-[#e2e8f0] bg-white p-8 text-center shadow-sm">
      {recent === null ? (
        <>
          <p className="text-3xl">🎯</p>
          <p className="mt-3 font-bold text-[#1e293b]">還沒有考試目標</p>
          <p className="mt-1 text-sm text-[#64748b]">
            在下方建立第一個目標，這裡會顯示倒計時。
          </p>
        </>
      ) : (
        <>
          <p className="text-sm font-semibold text-[#64748b]">
            距離「{recent.name}」
          </p>
          {days !== null && days < 0 ? (
            <p className="mt-2 text-4xl font-extrabold text-[#94a3b8]">已過期</p>
          ) : (
            <p className="mt-2 text-6xl font-extrabold tabular-nums text-[#4f46e5]">
              {days === null ? "–" : days}
            </p>
          )}
          <p className="mt-1 text-sm text-[#64748b]">
            {days === null ? recent.date : `${countdownText(recent.date)} · ${recent.date}`}
          </p>
          {next && (
            <p className="mt-4 inline-block rounded-full bg-[#f1f5f9] px-4 py-1.5 text-xs text-[#475569]">
              次近：{next.name}（{countdownText(next.date)}）
            </p>
          )}
        </>
      )}
    </section>
  );
}
