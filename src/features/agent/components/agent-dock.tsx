"use client";

import { useState } from "react";

import type { ChatMessageView } from "../use-agent-chat";
import { AgentChatPane } from "./agent-chat-pane";

/**
 * Agent 雙形態停靠（epic-06 spec B8 / FR-16 / NFR-1 降級 / 票 04）：
 * ≥1024px 學習本三欄右欄常駐；窄屏為可喚起抽屜 + 懸浮按鈕。
 * 單一 AgentChatPane 實例——用定位切換形態（窄屏 fixed 抽屜 / 桌面 static
 * 格位），狀態不隨斷點丟失；本組件只管形態，不含業務邏輯。
 */

type TagOption = { id: string; name: string };

export function AgentDock({
  bookId,
  questionId,
  initialMessages,
  gradeTags,
  topicTags,
}: {
  bookId: string;
  questionId?: string;
  initialMessages: ChatMessageView[];
  gradeTags: TagOption[];
  topicTags: TagOption[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* 桌面：右欄格位常駐（父層 grid 的第三欄）；窄屏隱藏。 */}
      <aside className="hidden lg:block">
        <div className="h-[calc(100vh-9rem)] sticky top-6">
          <AgentChatPane
            bookId={bookId}
            questionId={questionId}
            initialMessages={initialMessages}
            gradeTags={gradeTags}
            topicTags={topicTags}
          />
        </div>
      </aside>

      {/* 窄屏：懸浮按鈕（NFR-1 降級）+ 抽屜；桌面隱藏（形態切換純 CSS 斷點）。 */}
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
                onClose={() => setOpen(false)}
              />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
