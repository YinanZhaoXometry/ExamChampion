# Epic 06 — agent-extraction（AI 助理与识题）

Owner's ask (verbatim): “接下来开始规划所有的工作，并且开始并行开搞” — 2026-11-23。
Requirements source: PRD §4.5（FR-16..20：聊天窗/多模态/批量提取/HITL 确认）、
§4.4 FR-11 渠道 3；spine AD-1（AI 流式 Route Handler 例外）、AD-5（structured
output + 自检、瞬态载荷）、AD-6（R2 presign）、AD-7（聊天消息 QuestionMarkdown）。

Status: implemented 2026-11-23 — tickets t01 7a18042 / t02 9c8a9b5 / t03 8f067d2 / t04 dfcf260（board 關單見 issues/01..04 Comments）；worktree ../math-champion-p1-06, branch epic/p1-06-agent；**待 merger 合併**（本 Lane 不 merge/push；遷移 0003_purple_nuke.sql 按 Gotchas 由 merger 串行處理）；登入態手測清單留 owner（發文本/傳圖/確認一張卡）

Scope: 学习本页右栏聊天窗（替换占位卡）、多模态上传（R2 presign 直传）、
批量识题提取（vision model + 自检）、确认卡（HITL，确认走 book.importManual）、
文本问答（流式）。Blocks: —。
Dev port: 3004。
