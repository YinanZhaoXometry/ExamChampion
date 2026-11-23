# Epic 06 spec — agent-extraction

已读：spine AD-1/5/6/7、PRD §4.5、addendum（Khanmigo 教训）、AGENTS.md。
聊天护栏两条仍待用户拍板（arch memlog question）——本 epic 按 B7 软护栏实现。

| # | 决策 | 理由 |
|---|---|---|
| B1 | `agent_messages(id, user_id, book_id→books RESTRICT, role 'user'\|'assistant', content_md, image_keys text[] default {}, created_at)`——每 (user, book) 一条会话线；agent feature 所有；查询全带 userId 谓词 | FR-16 上下文感知；架构评审 F11 |
| B2 | 图片上传：`POST /api/uploads/presign` Route Handler（session 校验 + assertUploadable 白名单）→ 客户端 PUT R2 → 消息携带 object key；聊天图片经 `lib/storage.publicUrl` 展示 | AD-6 唯一存储接缝 |
| B3 | 提取流（FR-18/19）：用户发图片消息 → 服务端 vision model（structured output：题目数组 title/body_md/answer_md/analysis_md + 建议 grade/topic 标签名）→ **自检步**（逐题复核有解性；失败题剔除并提示，不炸整批）→ 候选卡渲染在前端（**瞬态，不落库**）→ 用户逐卡编辑/确认 → 确认动作调 `book.importManual`（AD-9 唯一写入口；epic 04 已有）→ 卡消失 + 题目进左列 | FR-19 HITL；架构评审 F4（客户端不可伪造 origin——importManual 内部裁定） |
| B4 | 文本问答（FR-20）：AI 流式 Route Handler（`/api/agent/chat`，session 校验——AD-1 两类例外之一）；上下文 = 当前选中题（客户端传 questionId，服务端经 book.getQuestionForUser 校验归属）+ 本会话近 N 条历史；完成后 user/assistant 消息落 agent_messages | FR-20；AD-1 例外白名单 |
| B5 | 聊天消息渲染走 QuestionMarkdown（数学公式/表格）；流式期间纯文本渐进显示，完成后替换为 QuestionMarkdown | AD-7 全站唯一渲染 |
| B6 | 标签建议映射：提取返回的 grade/topic 是**标签名字符串** → 服务端对照 bank.listTags 名字映射为既有标签；无匹配则该题置空标签并在卡上提示可手选 | FR-18 建议标签；不静默造新标签（标签管理归 admin，FR-4） |
| B7 | 软护栏（用户未拍板 hard 版）：system prompt 指示「先给引导提示与思路分层，完整解法在用户明确要求时给出」+ 输入框上方常驻一行提示「練習優先：建議先自己試，再問思路」 | Khanmigo 教训（addendum）；hard 版留 memlog question |
| B8 | UI：右栏占位卡替换为聊天窗（消息流 + 输入框 + 📷 上传按钮）；窄屏抽屉（NFR-1 降级）；提取候选卡内嵌消息流（紧凑预览：题干/答案/标签 chip + 確認添加/捨棄） | FR-16、原型 §book 右栏交互基线 |

Slice: 01（schema+presign route+上传组件）→ 02（提取管线+确认卡）→ 03（文本问答流式+历史持久化）→ 04（右栏接线进 book 页）。
