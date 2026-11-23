"use client";

import { useCallback, useState } from "react";

/**
 * 聊天 hook（epic-06 spec B4/B5 / 票 03）：發送 → 流式接收 → 歷史。
 * 歷史由頁面 RSC 服務端 getThread（userId 謂詞）取好後以 initialMessages
 * 傳入（客戶端不重取）；發送走 POST /api/agent/chat（AD-1 流式例外），
 * 讀 response body 逐塊推進——流式期間純文本漸進顯示（streaming 標記），
 * 完成後由渲染層換 QuestionMarkdown（AD-7 唯一渲染，spec B5）。
 * 附件圖片由上傳助手先傳 R2（AD-6），消息只帶對象鍵；客戶端視圖另帶
 * publicUrl 供 <img> 直接展示（上傳響應已含，客戶端不持 R2 憑據）。
 */

export type ChatMessageView = {
  id: string;
  role: "user" | "assistant";
  contentMd: string;
  /** 客戶端視圖的圖片展示 URL（由對象鍵經服務端 publicUrl 還原）。 */
  imageUrls: string[];
  /** true = 助理流式輸出中（純文本漸進）；完成後置 false。 */
  streaming?: boolean;
};

export type ChatImageAttachment = { key: string; publicUrl: string };

export function useAgentChat({
  bookId,
  questionId,
  initialMessages,
}: {
  bookId: string;
  questionId?: string;
  initialMessages: ChatMessageView[];
}) {
  const [messages, setMessages] =
    useState<ChatMessageView[]>(initialMessages);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = useCallback(
    async (text: string, images: ChatImageAttachment[] = []) => {
      const trimmed = text.trim();
      if (sending) return;
      if (trimmed === "" && images.length === 0) return;

      const userView: ChatMessageView = {
        id: crypto.randomUUID(),
        role: "user",
        contentMd: trimmed === "" ? "請看這張圖片。" : trimmed,
        imageUrls: images.map((img) => img.publicUrl),
      };
      const assistantId = crypto.randomUUID();
      setMessages((prev) => [
        ...prev,
        userView,
        {
          id: assistantId,
          role: "assistant",
          contentMd: "",
          imageUrls: [],
          streaming: true,
        },
      ]);
      setSending(true);
      setError(null);

      try {
        const res = await fetch("/api/agent/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bookId,
            questionId,
            message: userView.contentMd,
            imageKeys: images.map((img) => img.key),
          }),
        });
        if (!res.ok || !res.body) {
          const body: unknown = await res.json().catch(() => null);
          const message =
            typeof body === "object" &&
            body !== null &&
            "error" in body &&
            typeof (body as { error: unknown }).error === "string"
              ? (body as { error: string }).error
              : "助理暫時聯繫不上，請稍後重試";
          throw new Error(message);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let acc = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          acc += decoder.decode(value, { stream: true });
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, contentMd: acc } : m,
            ),
          );
        }
        acc += decoder.decode(); // flush
        // 流結束：streaming 置 false → 渲染層由純文本換 QuestionMarkdown。
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, contentMd: acc, streaming: false } : m,
          ),
        );
      } catch (e) {
        // 失敗：移除空的助理佔位；user 消息保留（多數失敗發生在落庫後）。
        setMessages((prev) => prev.filter((m) => m.id !== assistantId));
        setError(
          e instanceof Error && e.message
            ? e.message
            : "網路異常，請稍後重試",
        );
      } finally {
        setSending(false);
      }
    },
    [bookId, questionId, sending],
  );

  return { messages, send, sending, error };
}
