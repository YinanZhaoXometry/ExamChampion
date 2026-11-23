# Epic 05 — ai-recommendation（AI 推荐后半）

Owner's ask (verbatim): “接下来开始规划所有的工作，并且开始并行开搞” — 2026-11-23。
Requirements source: PRD FR-9（混合式推荐）、spine AD-12（不变量全文），
架构 memlog 2026-11-23 用户裁决「智能推荐要 AI」。

Status: shipped 2026-11-23 — tickets t01 126a2f0 / t02 6db7cc8（快照/重排/回退/埋點 + 觸發點路由層組合）；AGENTS.md 表登記由 merger 補；worktree + branch 已刪

Scope: recommendations 快照表（goals 所有）、LLM 重排 + 推荐理由、失败回退规则、
impression/click 埋点（M3/C2 基线）。前置：epic 01/02/03/04 均已 shipped；
ruleCandidates（goals/reco.ts）已存在且带「規則推薦」标注。
Blocks: —。
Dev port: 3003。
