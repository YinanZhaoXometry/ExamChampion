"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import QuestionMarkdown from "@/components/question-markdown";

import type { ExtractionCandidate } from "../extraction";

/**
 * 提取候選卡（epic-06 spec B3/B8 / FR-19）：HITL 確認卡，內嵌消息流。
 * 緊湊預覽：標籤 chip + QuestionMarkdown 題幹 + 答案/解析 details 折疊 +
 * 「確認添加 / 捨棄」。FR-19 逐題編輯：編輯態展開 title/題幹/答案/解析
 * textarea 與年級/知識點標籤 select（選項由路由層傳入——客戶端不 import
 * bank barrel，會帶入 db）。確認走 confirmExtraction（→ book.importManual
 * AD-9 唯一寫入口）；捨棄僅前端移除，候選瞬態、不留任何痕跡。
 * 私人/公開 mini-toggle（FR-34 / epic-08 spec B3）：默認私人，確認時透傳。
 */

type TagOption = { id: string; name: string };
type ShareChoice = "private" | "public";

export function ExtractionCard({
  bookId,
  candidate,
  imageKeys,
  gradeTags,
  topicTags,
  onCurateBook,
  onDone,
}: {
  bookId: string;
  candidate: ExtractionCandidate;
  imageKeys: string[];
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
    extractionImageKeys?: string[];
  }) => Promise<
    | { ok: true; bookId: string; questionId: string }
    | { ok: false; error: string }
  >;
  /** 確認成功或捨棄後由父層把卡從消息流移除。 */
  onDone: () => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [share, setShare] = useState<ShareChoice>("private");

  const [title, setTitle] = useState(candidate.title);
  const [bodyMd, setBodyMd] = useState(candidate.bodyMd);
  const [answerMd, setAnswerMd] = useState(candidate.answerMd);
  const [analysisMd, setAnalysisMd] = useState(candidate.analysisMd);
  const [gradeTagId, setGradeTagId] = useState(candidate.gradeTagId ?? "");
  const [topicTagId, setTopicTagId] = useState(candidate.topicTagId ?? "");

  const tagName = (id: string) =>
    [...gradeTags, ...topicTags].find((t) => t.id === id)?.name ?? null;

  const confirm = () => {
    startTransition(() => {
      void (async () => {
        setError(null);
        const tagIds = [gradeTagId, topicTagId].filter((id) => id !== "");
        const result = await onCurateBook({
          op: "intake",
          bookId,
          extractionImageKeys: imageKeys,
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
        // 收錄成功：卡消失 + 左列出現新題（importManual 已 revalidate，
        // router.refresh 取新 RSC 樹）。
        onDone();
        router.refresh();
      })();
    });
  };

  const discard = () => {
    // 瞬態候選：直接移除，不落任何庫（spec B3）。
    onDone();
  };

  return (
    <div className="rounded-xl border border-[#e2e8f0] bg-white p-3 shadow-sm">
      {/* 標題行 + 標籤 chip（chip 隨編輯選擇即時變化） */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center rounded-full bg-[#ede9fe] px-2 py-0.5 text-xs font-semibold text-[#5b21b6]">
          識題候選
        </span>
        {gradeTagId !== "" && tagName(gradeTagId) ? (
          <span className="inline-flex items-center rounded-full bg-[#dbeafe] px-2 py-0.5 text-xs font-medium text-[#1e40af]">
            {tagName(gradeTagId)}
          </span>
        ) : null}
        {topicTagId !== "" && tagName(topicTagId) ? (
          <span className="inline-flex items-center rounded-full bg-[#f1f5f9] px-2 py-0.5 text-xs font-medium text-[#475569]">
            {tagName(topicTagId)}
          </span>
        ) : null}
        <button
          type="button"
          onClick={() => setEditing((v) => !v)}
          className="ml-auto text-xs font-semibold text-[#4f46e5] transition hover:text-[#4338ca]"
        >
          {editing ? "收起編輯" : "編輯"}
        </button>
      </div>

      {/* 未知標籤置空提示（spec B6：不靜默造新標籤） */}
      {candidate.tagNote ? (
        <p className="mt-1.5 text-xs text-[#92400e]">{candidate.tagNote}</p>
      ) : null}

      {editing ? (
        <div className="mt-2 space-y-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="標題"
            className="w-full rounded-lg border border-[#e2e8f0] px-2.5 py-1.5 text-sm focus:border-[#4f46e5] focus:outline-none"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={gradeTagId}
              onChange={(e) => setGradeTagId(e.target.value)}
              className="rounded-lg border border-[#e2e8f0] px-2 py-1.5 text-xs focus:border-[#4f46e5] focus:outline-none"
            >
              <option value="">年級：不選</option>
              {gradeTags.map((tag) => (
                <option key={tag.id} value={tag.id}>
                  {tag.name}
                </option>
              ))}
            </select>
            <select
              value={topicTagId}
              onChange={(e) => setTopicTagId(e.target.value)}
              className="rounded-lg border border-[#e2e8f0] px-2 py-1.5 text-xs focus:border-[#4f46e5] focus:outline-none"
            >
              <option value="">知識點：不選</option>
              {topicTags.map((tag) => (
                <option key={tag.id} value={tag.id}>
                  {tag.name}
                </option>
              ))}
            </select>
          </div>
          <textarea
            value={bodyMd}
            onChange={(e) => setBodyMd(e.target.value)}
            rows={4}
            placeholder="題幹（Markdown）"
            className="w-full rounded-lg border border-[#e2e8f0] px-2.5 py-1.5 font-mono text-xs focus:border-[#4f46e5] focus:outline-none"
          />
          <textarea
            value={answerMd}
            onChange={(e) => setAnswerMd(e.target.value)}
            rows={2}
            placeholder="答案（Markdown）"
            className="w-full rounded-lg border border-[#e2e8f0] px-2.5 py-1.5 font-mono text-xs focus:border-[#4f46e5] focus:outline-none"
          />
          <textarea
            value={analysisMd}
            onChange={(e) => setAnalysisMd(e.target.value)}
            rows={2}
            placeholder="解析（可留空）"
            className="w-full rounded-lg border border-[#e2e8f0] px-2.5 py-1.5 font-mono text-xs focus:border-[#4f46e5] focus:outline-none"
          />
        </div>
      ) : (
        <div className="mt-2">
          <p className="truncate text-sm font-bold text-[#1e293b]">{title}</p>
          {/* AD-7：預覽渲染同樣只經 QuestionMarkdown（題幹/答案/聊天三面同源） */}
          <div className="mt-1.5 max-h-40 overflow-y-auto pr-1">
            <QuestionMarkdown markdown={bodyMd} />
          </div>
          <details className="mt-2 rounded-lg border border-[#f1f5f9] bg-[#f8fafc] px-2.5 py-1.5">
            <summary className="cursor-pointer text-xs font-bold text-[#475569]">
              答案與解析
            </summary>
            <div className="mt-2 max-h-40 overflow-y-auto pr-1">
              <QuestionMarkdown markdown={answerMd} />
              {analysisMd.trim() !== "" ? (
                <div className="mt-2 border-t border-[#f1f5f9] pt-2">
                  <QuestionMarkdown markdown={analysisMd} />
                </div>
              ) : null}
            </div>
          </details>
        </div>
      )}

      {error ? <p className="mt-1.5 text-xs text-[#b91c1c]">{error}</p> : null}

      {/* 私人/公開 mini-toggle（FR-34 / spec B3）：確認時透傳 share，默認私人 */}
      <div className="mt-2.5 flex items-center gap-2">
        <span className="text-xs font-bold text-[#475569]">可見性</span>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setShare("private")}
            aria-pressed={share === "private"}
            className={
              share === "private"
                ? "rounded-full bg-[#4f46e5] px-2.5 py-1 text-xs font-bold text-white transition"
                : "rounded-full border border-[#e2e8f0] bg-white px-2.5 py-1 text-xs font-semibold text-[#64748b] transition hover:border-[#4f46e5]"
            }
          >
            🔒 私人
          </button>
          <button
            type="button"
            onClick={() => setShare("public")}
            aria-pressed={share === "public"}
            className={
              share === "public"
                ? "rounded-full bg-[#4f46e5] px-2.5 py-1 text-xs font-bold text-white transition"
                : "rounded-full border border-[#e2e8f0] bg-white px-2.5 py-1 text-xs font-semibold text-[#64748b] transition hover:border-[#4f46e5]"
            }
          >
            🌍 公開
          </button>
        </div>
        {share === "public" ? (
          <span className="text-xs text-[#94a3b8]">確認後進題庫，可被頂/踩</span>
        ) : null}
      </div>

      <div className="mt-2.5 flex gap-2">
        <button
          type="button"
          onClick={confirm}
          disabled={pending}
          className="flex-1 rounded-xl bg-[#4f46e5] py-1.5 text-xs font-bold text-white transition hover:bg-[#4338ca] disabled:opacity-50"
        >
          {pending ? "收錄中…" : "確認添加"}
        </button>
        <button
          type="button"
          onClick={discard}
          disabled={pending}
          className="rounded-xl border border-[#e2e8f0] bg-white px-3 py-1.5 text-xs font-semibold text-[#64748b] transition hover:border-[#b91c1c] hover:text-[#b91c1c] disabled:opacity-50"
        >
          捨棄
        </button>
      </div>
    </div>
  );
}
