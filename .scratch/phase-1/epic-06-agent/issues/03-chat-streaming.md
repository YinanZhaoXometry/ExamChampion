# 03: 文本问答流式 + 历史持久化
**What to build:** `app/api/agent/chat/route.ts`：POST {bookId, questionId?, history 窗口由服务端自查, message, imageKeys?} → session 校验 → 落 user 消息 → lib/ai text model stream（system prompt 按 spec B7 软护栏 + 当前题目上下文经 book 导出校验归属）→ 流式 Response（AD-1 例外）→ 完成后落 assistant 消息（服务端流结束后写入；客户端流结束即渲染）。客户端 `useAgentChat` hook：发送/流式接收/历史加载（getThread）。消息渲染：流式期纯文本 → 完成后 QuestionMarkdown。
**Blocked by:** 01, 02
**Bound by:** AD-1（流式例外+session 校验）, AD-5, AD-7；spec B4/B5/B7
**Status:** ready-for-agent
- [ ] Route Handler 无会话 401
- [ ] questionId 归属校验（他人题目 404，IDOR 防线）
- [ ] 历史 getThread 带 userId 谓词
- [ ] npm run spec 绿
