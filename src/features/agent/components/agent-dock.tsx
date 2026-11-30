"use client";

import { useState } from "react";

import type { ChatMessageView } from "../use-agent-chat";
import { AgentChatPane } from "./agent-chat-pane";

/**
 * Agent 雙形態停靠（epic-06 spec B8 / FR-16 / NFR-1 降級 / 票 04）：
 * ≥1024px 學習本三欄右欄常駐；窄屏為可喚起抽屜 + 懸浮按鈕。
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

export function AgentDock({
  bookId,
  questionId,
  initialMessages,
  gradeTags,
  topicTags,
  onCurateBook,
}: {
  bookId: string;
  questionId?: string;
  initialMessages: ChatMessageView[];
  gradeTags: TagOption[];
  topicTags: TagOption[];
  onCurateBook: IntakeAction;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <aside className="hidden lg:block">
        <div className="h-[calc(100vh-9rem)] sticky top-6">
          <AgentChatPane
            bookId={bookId}
            questionId={questionId}
            initialMessages={initialMessages}
            gradeTags={gradeTags}
            topicTags={topicTags}
            onCurateBook={onCurateBook}
          />
        </div>
      </aside>

      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="開啟學習助理"
        className="fixed bottom-5 right-5 z-40 flex h-12 items-center gap-1.5 rounded-full bg-[#4f46e5] px-4 text-sm font-bold text-white shadow-lg transition hover:bg-[#4338ca] lg:hidden"
      >
        <span aria-hidden>💬</span> 學習助理
      </button>

      {open ? (
        <div className="lg:hidden">
          <button
            type="button"
            aria-label="關閉學習助理抽屜"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 bg-slate-900/40"
          />
          <div className="fixed inset-y-0 right-0 z-50 flex w-[92vw] max-w-sm flex-col p-3">
            <div className="min-h-0 flex-1">
              <AgentChatPane
                bookId={bookId}
                questionId={questionId}
                initialMessages={initialMessages}
                gradeTags={gradeTags}
                topicTags={topicTags}
                onCurateBook={onCurateBook}
                onClose={() => setOpen(false)}
              />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
