import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { streamText, type ModelMessage } from "ai";
import { z } from "zod";

import { getQuestionForUser } from "@/features/bank";
import { getThread, appendThreadMessages } from "@/features/agent";
import { mediaTypeOfKey } from "@/features/agent/extraction";
import { getBook } from "@/features/book";
import { auth } from "@/features/auth";
import { textModel, visionModel } from "@/lib/ai";
import { publicUrl } from "@/lib/storage";

/**
 * 文本問答流式 Route Handler（epic-06 spec B4/B5/B7 / AD-1 兩類例外之一 /
 * AD-5 / FR-20）：POST {bookId, questionId?, message, imageKeys?} →
 * session 校驗（AD-4：handler 自查，proxy 不是權限邊界）→ book/question
 * 歸屬校驗（userId 謂詞，他人題目 404——IDOR 防線）→ 落 user 消息 →
 * 上下文（當前選中題 + 服務端自查的近 N 條歷史）→ text model 流式 →
 * 流結束後落 assistant 消息。不得新增第三類業務 Route Handler。
 */

const chatInputSchema = z.object({
  bookId: z.uuid(),
  questionId: z.uuid().optional(),
  message: z.string().trim().min(1, "消息不可為空").max(4000),
  imageKeys: z.array(z.string().min(1)).max(8).default([]),
});

/** 會話歷史窗口（spec B4「近 N 條」；舊→新連同當前消息一併入 prompt）。 */
const HISTORY_WINDOW = 12;

/**
 * 軟護欄 system prompt（spec B7，用戶未拍板 hard 版——**不實現**硬門禁：
 * 不做輸出攔截/關鍵詞封鎖，只靠提示詞引導「練習優先」；hard 版留 memlog
 * question 待 owner 裁定）。Khanmigo 教訓：不直接餵答案，分層引導。
 */
const AGENT_SYSTEM_PROMPT = [
  "你是小學生家長配置的數學學習助理，全程用繁體中文回覆。",
  "教學原則（練習優先）：先給引導提示與思路分層——先一個小提示，",
  "學生跟進後再給思路、關鍵步驟；完整解法只在學生明確要求時給出。",
  "語氣鼓勵、簡潔，一次不要灌太多。回答用 Markdown（可用 $…$ / $$…$$ 數學式）。",
  "若對話附有當前題目上下文，回答圍繞該題展開；題目之外的一般數學問題也照上",
  "述原則引導。",
].join("");

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "請先登入" }, { status: 401 });
  }
  const userId = session.user.id;

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "請求格式不正確" }, { status: 400 });
  }
  const parsed = chatInputSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "對話參數不正確" },
      { status: 400 },
    );
  }
  // 圖片鍵必須屬於呼叫者自己的前綴（phase1 評審 MED：防跨用戶餵圖/路徑偽造）。
  const keyPrefix = `u/${userId}/`;
  if (parsed.data.imageKeys.some((k) => !k.startsWith(keyPrefix))) {
    return NextResponse.json({ error: "圖片來源無效" }, { status: 400 });
  }
  const { bookId, questionId, message, imageKeys } = parsed.data;

  // book 歸屬（userId 謂詞；非本書不可讀寫該會話線）。
  const book = await getBook(userId, bookId);
  if (!book) {
    return NextResponse.json({ error: "學習本不存在" }, { status: 404 });
  }

  // 當前選中題上下文（FR-20）：經 bank 唯一讀口校驗「公開或本人 + active」，
  // 他人題目一律 404（票 03 驗收項 IDOR 防線）。
  let questionContext: {
    title: string;
    bodyMd: string;
    answerMd: string;
    analysisMd: string | null;
  } | null = null;
  if (questionId) {
    const q = await getQuestionForUser(userId, questionId);
    if (!q) {
      return NextResponse.json({ error: "題目不存在" }, { status: 404 });
    }
    questionContext = {
      title: q.title,
      bodyMd: q.bodyMd,
      answerMd: q.answerMd,
      analysisMd: q.analysisMd,
    };
  }

  try {
    // 先落 user 消息（含附件圖鍵），再自查歷史窗口——當前消息即歷史最後一條。
    await appendThreadMessages(userId, book.id, [
      {
        role: "user",
        contentMd: message,
        imageKeys: imageKeys.length > 0 ? imageKeys : undefined,
      },
    ]);
    const thread = await getThread(userId, book.id, HISTORY_WINDOW);

    const model = imageKeys.length > 0 ? visionModel() : textModel();
    const messages: ModelMessage[] = [];
    if (questionContext) {
      // 當前題上下文作為首條 user 場景說明（FR-20 對題追問；講解不產生新記錄）。
      messages.push({
        role: "user",
        content:
          `【當前題目上下文】${questionContext.title}\n` +
          `題幹：\n${questionContext.bodyMd}\n` +
          `答案：\n${questionContext.answerMd}\n` +
          `解析：\n${questionContext.analysisMd ?? "（無解析）"}\n` +
          "（以上上下文僅供你輔助講解，不要整段復述。）",
      });
      messages.push({
        role: "assistant",
        content: "好的，我已了解當前題目，會圍繞它引導你思考。",
      });
    }
    for (let i = 0; i < thread.length; i++) {
      const m = thread[i]!;
      const isCurrent = i === thread.length - 1;
      // 當前用戶消息帶附件圖 → 以 file 部件發給 vision model（AI SDK 7；
      // "image" 部件已棄用）。歷史消息的圖只記文字標記，不重發。
      if (isCurrent && m.role === "user" && m.imageKeys.length > 0) {
        messages.push({
          role: "user",
          content: [
            { type: "text", text: m.contentMd },
            ...m.imageKeys.map((key) => ({
              type: "file" as const,
              data: new URL(publicUrl(key)),
              mediaType: mediaTypeOfKey(key),
            })),
          ],
        });
        continue;
      }
      const note =
        m.imageKeys.length > 0 && m.role === "user"
          ? "（學生當時附了圖片）\n"
          : "";
      messages.push({ role: m.role, content: `${note}${m.contentMd}` });
    }

    const result = streamText({
      model,
      system: AGENT_SYSTEM_PROMPT,
      messages,
      onFinish: async ({ text }) => {
        if (!text.trim()) return;
        try {
          // 服務端流結束後持久化 assistant 消息（spec B4：客戶端流結束即渲染，
          // 落庫與展示解耦）。
          await appendThreadMessages(userId, book.id, [
            { role: "assistant", contentMd: text },
          ]);
        } catch (error) {
          console.error("[agent] assistant 消息落庫失敗:", error);
        }
      },
    });

    return result.toTextStreamResponse();
  } catch (error) {
    console.error("[agent] chat stream failed:", error);
    return NextResponse.json(
      { error: "助理暫時聯繫不上，請稍後重試" },
      { status: 502 },
    );
  }
}
