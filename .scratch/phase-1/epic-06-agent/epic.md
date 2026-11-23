# Epic 06 — agent-extraction（AI 助理与识题）

Owner's ask (verbatim): “接下来开始规划所有的工作，并且开始并行开搞” — 2026-11-23。
Requirements source: PRD §4.5（FR-16..20：聊天窗/多模态/批量提取/HITL 确认）、
§4.4 FR-11 渠道 3；spine AD-1（AI 流式 Route Handler 例外）、AD-5（structured
output + 自检、瞬态载荷）、AD-6（R2 presign）、AD-7（聊天消息 QuestionMarkdown）。

Status: claimed 2026-11-23, worktree ../math-champion-p1-06, branch epic/p1-06-agent

Scope: 学习本页右栏聊天窗（替换占位卡）、多模态上传（R2 presign 直传）、
批量识题提取（vision model + 自检）、确认卡（HITL，确认走 book.importManual）、
文本问答（流式）。Blocks: —。
Dev port: 3004。
