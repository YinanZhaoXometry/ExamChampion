"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

/**
 * 手動錄入彈窗（FR-11 渠道② / ticket 03 / spec B3）：提交走 importManual
 * ——題目行經 bank.createQuestion 唯一寫入口創建（AD-9），隨後進默認本。
 * 年級/知識點選項來自 bank.listTags 真實標籤（路由層傳入，客戶端不 import
 * bank barrel——會帶入 db）。題幹/答案為 Markdown 源（AD-7），提示支援
 * LaTeX。公開/私人 toggle（FR-34 / epic-08 spec B2）：默認私人，公開即
 * 進題庫分享（share 透傳 importManual → createQuestion）。
 */

type TagOption = { id: string; name: string };
type ShareChoice = "private" | "public";

export function ManualEntryDialog({
  bookId,
  gradeTags,
  topicTags,
  onCurateBook,
}: {
  bookId?: string;
  gradeTags: TagOption[];
  topicTags: TagOption[];
  onCurateBook: (input: {
    op: "intake";
    bookId?: string;
    draft: {
      title: string;
      bodyMd: string;
      answerMd: string;
      analysisMd?: string;
      tagIds?: string[];
      share?: ShareChoice;
    };
  }) => Promise<
    | { ok: true; bookId: string; questionId: string }
    | { ok: false; error: string }
  >;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [gradeTagId, setGradeTagId] = useState("");
  const [topicTagId, setTopicTagId] = useState("");
  const [bodyMd, setBodyMd] = useState("");
  const [answerMd, setAnswerMd] = useState("");
  const [analysisMd, setAnalysisMd] = useState("");
  const [share, setShare] = useState<ShareChoice>("private");

  const close = () => {
    setOpen(false);
    setError(null);
  };

  const submit = () => {
    startTransition(() => {
      void (async () => {
        setError(null);
        const tagIds = [gradeTagId, topicTagId].filter((id) => id !== "");
        const result = await onCurateBook({
          op: "intake",
          bookId,
          draft: {
            title,
            bodyMd,
            answerMd,
            analysisMd: analysisMd.trim() === "" ? undefined : analysisMd,
            tagIds: tagIds.length > 0 ? tagIds : undefined,
            share,
          },
        });
        if (!result.ok) {
          setError(result.error);
          return;
        }
        // 提交後進左列：addedAt 新→舊排首；帶 q/new 參數打開詳情並掛「新收錄」徽章。
        setOpen(false);
        setTitle("");
        setGradeTagId("");
        setTopicTagId("");
        setBodyMd("");
        setAnswerMd("");
        setAnalysisMd("");
        setShare("private");
        router.push(`/math/book?filter=all&q=${result.questionId}&new=${result.questionId}`);
        router.refresh();
      })();
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full rounded-xl bg-[#4f46e5] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#4338ca]"
      >
        ＋ 手動錄入題目
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="手動錄入題目"
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#1e293b]">
                手動錄入題目
              </h2>
              <button
                type="button"
                onClick={close}
                className="text-sm text-[#64748b] transition hover:text-[#1e293b]"
              >
                關閉
              </button>
            </div>

            <div className="space-y-4">
              <label className="block">
                <span className="mb-1 block text-xs font-bold text-[#475569]">
                  標題
                </span>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="例如：雞兔同籠問題"
                  className="w-full rounded-lg border border-[#e2e8f0] px-3 py-2 text-sm focus:border-[#4f46e5] focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-xs font-bold text-[#475569]">
                    年級
                  </span>
                  <select
                    value={gradeTagId}
                    onChange={(e) => setGradeTagId(e.target.value)}
                    className="w-full rounded-lg border border-[#e2e8f0] px-3 py-2 text-sm focus:border-[#4f46e5] focus:outline-none"
                  >
                    <option value="">不選</option>
                    {gradeTags.map((tag) => (
                      <option key={tag.id} value={tag.id}>
                        {tag.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-bold text-[#475569]">
                    知識點
                  </span>
                  <select
                    value={topicTagId}
                    onChange={(e) => setTopicTagId(e.target.value)}
                    className="w-full rounded-lg border border-[#e2e8f0] px-3 py-2 text-sm focus:border-[#4f46e5] focus:outline-none"
                  >
                    <option value="">不選</option>
                    {topicTags.map((tag) => (
                      <option key={tag.id} value={tag.id}>
                        {tag.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="mb-1 block text-xs font-bold text-[#475569]">
                  題幹（Markdown）
                  <span className="ml-2 font-medium text-[#94a3b8]">
                    {"支援 LaTeX：行內 $x^2$、獨立 $$\\sum_{i=1}^n i$$"}
                  </span>
                </span>
                <textarea
                  value={bodyMd}
                  onChange={(e) => setBodyMd(e.target.value)}
                  rows={5}
                  placeholder="題目內容，可用 Markdown 與 LaTeX 公式"
                  className="w-full rounded-lg border border-[#e2e8f0] px-3 py-2 font-mono text-sm focus:border-[#4f46e5] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-bold text-[#475569]">
                  答案（Markdown）
                </span>
                <textarea
                  value={answerMd}
                  onChange={(e) => setAnswerMd(e.target.value)}
                  rows={3}
                  placeholder="正確答案"
                  className="w-full rounded-lg border border-[#e2e8f0] px-3 py-2 font-mono text-sm focus:border-[#4f46e5] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-bold text-[#475569]">
                  解析（Markdown，可留空）
                </span>
                <textarea
                  value={analysisMd}
                  onChange={(e) => setAnalysisMd(e.target.value)}
                  rows={3}
                  placeholder="解題思路與步驟"
                  className="w-full rounded-lg border border-[#e2e8f0] px-3 py-2 font-mono text-sm focus:border-[#4f46e5] focus:outline-none"
                />
              </label>

              {/* 公開/私人（FR-34 / epic-08 spec B2）：默認私人，公開進題庫分享 */}
              <div className="rounded-lg bg-[#f8fafc] px-3 py-2.5">
                <span className="mb-1.5 block text-xs font-bold text-[#475569]">
                  可見性
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShare("private")}
                    aria-pressed={share === "private"}
                    className={
                      share === "private"
                        ? "flex-1 rounded-xl bg-[#4f46e5] px-3 py-1.5 text-xs font-bold text-white transition"
                        : "flex-1 rounded-xl border border-[#e2e8f0] bg-white px-3 py-1.5 text-xs font-semibold text-[#64748b] transition hover:border-[#4f46e5]"
                    }
                  >
                    🔒 私人自用
                  </button>
                  <button
                    type="button"
                    onClick={() => setShare("public")}
                    aria-pressed={share === "public"}
                    className={
                      share === "public"
                        ? "flex-1 rounded-xl bg-[#4f46e5] px-3 py-1.5 text-xs font-bold text-white transition"
                        : "flex-1 rounded-xl border border-[#e2e8f0] bg-white px-3 py-1.5 text-xs font-semibold text-[#64748b] transition hover:border-[#4f46e5]"
                    }
                  >
                    🌍 公開分享到題庫
                  </button>
                </div>
                <p className="mt-1.5 text-xs text-[#94a3b8]">
                  {share === "public"
                    ? "公開後其他人可在題庫看到此題（署名），並可頂/踩。"
                    : "僅自己可見，可練習、可導入學習本。"}
                </p>
              </div>

              {error && (
                <p className="text-sm font-semibold text-[#b91c1c]">{error}</p>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={submit}
                  disabled={pending}
                  className="flex-1 rounded-xl bg-[#4f46e5] py-2.5 text-sm font-bold text-white transition hover:bg-[#4338ca] disabled:opacity-50"
                >
                  {pending ? "錄入中…" : "收進學習本"}
                </button>
                <button
                  type="button"
                  onClick={close}
                  className="rounded-xl border border-[#e2e8f0] bg-white px-4 py-2.5 text-sm font-bold text-[#64748b] transition hover:bg-slate-50"
                >
                  取消
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
