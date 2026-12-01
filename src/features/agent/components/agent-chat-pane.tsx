"use client";

import { useRef, useState } from "react";

import QuestionMarkdown from "@/components/question-markdown";

import { extractFromImages } from "../actions/extract";
import type { ExtractionCandidate } from "../extraction";
import { uploadImage } from "../upload";
import {
  useAgentChat,
  type ChatImageAttachment,
  type ChatMessageView,
} from "../use-agent-chat";
import { ExtractionCard } from "./extraction-card";

/**
 * 學習助理聊天窗（epic-06 spec B4/B5/B7/B8 / FR-16..20 / 票 04）：消息流
 * （QuestionMarkdown 唯一渲染，流式期純文本漸進——AD-7/B5）+ 輸入框 +
 * 📷 上傳 + 候選卡內嵌。📦 流程：圖片先經 uploadImage 直傳 R2（AD-6），
 * 再 extractFromImages 瞬態提取 → 候選卡（確認走 importManual 唯一寫入口，
 * 捨棄不留痕）；提取與文本問答是兩條獨立路徑（不互發聊天消息）。
 * 輸入框上方常駐軟護欄提示（spec B7：hard 版留 memlog question）。
 * bookId/questionId 由路由層傳入（AD-11 組合歸路由層）。
 */

type TagOption = { id: string; name: string };
type IntakeAction = (input: {
  op: "intake";
  bookId?: string;
  draft: {
    title: string;
    bodyMd: string;
    answerMd: string;
    analysisMd?: string;
    tagIds?: string[];
    share?: "private" | "public";
  };
  extractionImageKeys?: string[];
}) => Promise<
  | { ok: true; bookId: string; questionId: string }
  | { ok: false; error: string }
>;

type CandidateCard = {
  id: string;
  candidate: ExtractionCandidate;
  imageKeys: string[];
};

/** 單次識題最多圖數（presign 白名單上限 8，UI 收緊到 4 張/批）。 */
const MAX_BATCH_IMAGES = 4;

export function AgentChatPane({
  bookId,
  questionId,
  initialMessages,
  gradeTags,
  topicTags,
  onCurateBook,
  onClose,
}: {
  bookId: string;
  questionId?: string;
  initialMessages: ChatMessageView[];
  gradeTags: TagOption[];
  topicTags: TagOption[];
  onCurateBook: IntakeAction;
  /** 窄屏抽屜的關閉鈕（桌面常駐形態不傳則不渲染）。 */
  onClose?: () => void;
}) {
  const { messages, send, sending, error } = useAgentChat({
    bookId,
    questionId,
    initialMessages,
  });
  const [draft, setDraft] = useState("");
  const [uploading, setUploading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);
  const [extractNote, setExtractNote] = useState<string | null>(null);
  const [cards, setCards] = useState<CandidateCard[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const submitDraft = () => {
    if (sending || draft.trim() === "") return;
    const text = draft;
    setDraft("");
    void send(text);
  };

  const pickImages = () => fileInputRef.current?.click();

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    if (uploading || extracting) return;
    const picked = Array.from(files).slice(0, MAX_BATCH_IMAGES);
    if (files.length > MAX_BATCH_IMAGES) {
      setExtractError(`一次最多識題 ${MAX_BATCH_IMAGES} 張圖片`);
    }
    void (async () => {
      setUploading(true);
      setExtractError(null);
      setExtractNote(null);
      const uploaded: ChatImageAttachment[] = [];
      for (const file of picked) {
        const result = await uploadImage(file);
        if (result.ok) {
          uploaded.push({ key: result.key, publicUrl: result.publicUrl });
        } else {
          setExtractError(result.error);
        }
      }
      setUploading(false);
      if (uploaded.length === 0) return;

      // 瞬態提取（AD-5）：候選只進前端暫存，確認才落庫。
      setExtracting(true);
      const extraction = await extractFromImages({
        imageKeys: uploaded.map((u) => u.key),
      });
      setExtracting(false);
      if (!extraction.ok) {
        setExtractError(extraction.error);
        return;
      }
      setCards((prev) => [
        ...prev,
        ...extraction.candidates.map((candidate) => ({
          id: crypto.randomUUID(),
          candidate,
          imageKeys: uploaded.map((u) => u.key),
        })),
      ]);
      if (extraction.dropped.length > 0) {
        // 自檢剔除原因對用戶可見（票 02 驗收項）。
        setExtractNote(
          `自檢剔除 ${extraction.dropped.length} 題：` +
            extraction.dropped
              .map((d) => `《${d.title}》${d.reason}`)
              .join("；"),
        );
      }
      if (fileInputRef.current) fileInputRef.current.value = "";
    })();
  };

  const removeCard = (id: string) =>
    setCards((prev) => prev.filter((c) => c.id !== id));

  const busy = sending || uploading || extracting;

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white shadow-sm">
      {/* 頭部（窄屏抽屜帶關閉鈕） */}
      <div className="flex items-center justify-between border-b border-[#f1f5f9] px-4 py-3">
        <p className="text-sm font-extrabold text-[#1e293b]">學習助理</p>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-[#64748b] transition hover:text-[#1e293b] lg:hidden"
          >
            關閉
          </button>
        ) : null}
      </div>

      {/* 消息流（AD-7：完成態只經 QuestionMarkdown；流式期純文本，spec B5） */}
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-3">
        {messages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#cbd5e1] bg-white/60 p-4 text-center text-xs text-[#94a3b8]">
            問問這道題的思路，或 📷 拍下題目讓助理幫你收進學習本。
          </div>
        ) : null}
        {messages.map((m) =>
          m.role === "user" ? (
            <div key={m.id} className="flex justify-end">
              <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-[#4f46e5] px-3 py-2 text-sm text-white">
                {m.imageUrls.length > 0 ? (
                  <div className="mb-1.5 flex flex-wrap gap-1.5">
                    {m.imageUrls.map((url) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={url}
                        src={url}
                        alt="上傳圖片"
                        className="max-h-24 rounded-lg border border-white/30"
                      />
                    ))}
                  </div>
                ) : null}
                <p className="whitespace-pre-wrap break-words">{m.contentMd}</p>
              </div>
            </div>
          ) : (
            <div key={m.id} className="flex justify-start">
              <div className="max-w-[92%] rounded-2xl rounded-bl-sm bg-[#f8fafc] px-3 py-2">
                {m.streaming ? (
                  // 流式期純文本漸進（spec B5；完成後換 QuestionMarkdown）
                  <p className="whitespace-pre-wrap text-sm text-[#334155]">
                    {m.contentMd === "" ? "……" : m.contentMd}
                  </p>
                ) : (
                  <QuestionMarkdown
                    markdown={m.contentMd}
                    className="text-sm"
                  />
                )}
              </div>
            </div>
          ),
        )}

        {/* 候選卡內嵌消息流（spec B8）：確認→左列出現新題；捨棄→瞬態消失 */}
        {cards.length > 0 ? (
          <div className="space-y-2.5">
            {cards.map((card) => (
              <ExtractionCard
                key={card.id}
                bookId={bookId}
                candidate={card.candidate}
                imageKeys={card.imageKeys}
                gradeTags={gradeTags}
                topicTags={topicTags}
                onCurateBook={onCurateBook}
                onDone={() => removeCard(card.id)}
              />
            ))}
          </div>
        ) : null}
      </div>

      {/* 識題狀態 / 剔除原因 / 錯誤（瞬態，僅當次操作可見） */}
      {(uploading || extracting) && (
        <p className="px-4 pb-1 text-xs font-semibold text-[#4f46e5]">
          {uploading ? "圖片上傳中…" : "正在識題，請稍候…"}
        </p>
      )}
      {extractNote && (
        <p className="px-4 pb-1 text-xs text-[#92400e]">{extractNote}</p>
      )}
      {(extractError || error) && (
        <p className="px-4 pb-1 text-xs font-semibold text-[#b91c1c]">
          {extractError ?? error}
        </p>
      )}

      {/* 軟護欄提示（spec B7 常駐一行）+ 輸入區 */}
      <div className="border-t border-[#f1f5f9] px-3 pb-3 pt-2">
        <p className="mb-1.5 text-center text-xs text-[#94a3b8]">
          練習優先：建議先自己試，再問思路
        </p>
        <div className="flex items-end gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
            multiple
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
          <button
            type="button"
            onClick={pickImages}
            disabled={busy}
            title="上傳題目圖片（識題收錄）"
            className="rounded-xl border border-[#e2e8f0] bg-white px-2.5 py-2 text-base leading-none transition hover:border-[#4f46e5] disabled:opacity-50"
          >
            📷
          </button>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submitDraft();
              }
            }}
            rows={2}
            placeholder="問思路、問講解…"
            className="min-w-0 flex-1 resize-none rounded-xl border border-[#e2e8f0] px-2.5 py-2 text-sm focus:border-[#4f46e5] focus:outline-none"
          />
          <button
            type="button"
            onClick={submitDraft}
            disabled={busy || draft.trim() === ""}
            className="rounded-xl bg-[#4f46e5] px-3 py-2 text-sm font-bold text-white transition hover:bg-[#4338ca] disabled:opacity-50"
          >
            {sending ? "…" : "送出"}
          </button>
        </div>
      </div>
    </div>
  );
}
