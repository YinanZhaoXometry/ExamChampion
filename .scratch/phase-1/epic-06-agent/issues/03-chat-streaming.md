# 03: 文本问答流式 + 历史持久化
**What to build:** `app/api/agent/chat/route.ts`：POST {bookId, questionId?, history 窗口由服务端自查, message, imageKeys?} → session 校验 → 落 user 消息 → lib/ai text model stream（system prompt 按 spec B7 软护栏 + 当前题目上下文经 book 导出校验归属）→ 流式 Response（AD-1 例外）→ 完成后落 assistant 消息（服务端流结束后写入；客户端流结束即渲染）。客户端 `useAgentChat` hook：发送/流式接收/历史加载（getThread）。消息渲染：流式期纯文本 → 完成后 QuestionMarkdown。
**Blocked by:** 01, 02
**Bound by:** AD-1（流式例外+session 校验）, AD-5, AD-7；spec B4/B5/B7
**Status:** done 2026-11-23 — 8f067d2
- [x] Route Handler 无会话 401
- [x] questionId 归属校验（他人题目 404，IDOR 防线）
- [x] 历史 getThread 带 userId 谓词
- [x] npm run spec 绿

## Comments
- 落消息统一走新 `messages.ts`（appendThreadMessages）：chat route 与 confirm action 共用唯一插入路径；confirm-extraction 同步改造去掉直连 db.insert。
- questionId 归属校验实际经 `bank.getQuestionForUser`（票面写「book.getQuestionForUser」——该函数在 bank 导出面；app→bank 合法，book 也是这么用的）。
- 历史窗口 = 最近 12 条（HISTORY_WINDOW），含刚落的 user 消息一并入 prompt；历史消息的附件图只记「（学生当时附了图片）」文字标记，不重发。
- message 带附件图时自动切 vision model（AI_TEXT_MODEL 未必多模态；文本消息恒用 text model）。
- assistant 消息在 `streamText onFinish` 落库——与客户端「流结束即渲染」解耦；空文本不落。
- 流式响应 `result.toTextStreamResponse()`（纯文本流，客户端逐块拼接）；错误统一 JSON `{error}` + 4xx/5xx。
- 401 路径已 headless 验证；带会话的手测与 useAgentChat 全链路留 owner（同 epic 04 惯例）。
