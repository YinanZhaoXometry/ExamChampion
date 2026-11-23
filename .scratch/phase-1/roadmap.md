# Phase 1 — Board

| # | Epic | Scope | Blocks | Status |
|---|------|-------|--------|--------|
| 01 | bank-foundation | questions/tags/votes 表、`bank.createQuestion` 唯一写入口、管理端 CRUD+标签管理、题库浏览页 | 02,03,04,05,06,08 | shipped 2026-11-23 (merge 49a1178) |
| 02 | settings-goals | 用户设置（年级/掌握阈值/红绿灯窗口）、考试目标+倒计时、规则预筛候选（AD-12 前半） | 05 | shipped 2026-11-23 (merge 676cd7c) |
| 03 | practice-core | 掌握状态机（attempts/question_mastery/question_variants，AD-8）、三策略出题、作答自报流 | 04,05,06,07 | shipped 2026-11-23 |
| 04 | book | 学习本 CRUD、题库/手录/AI 三渠道导入、红绿灯展示 | 07,08 | shipped 2026-11-23 |
| 05 | ai-recommendation | AD-12 后半：recommendations 快照表、after() 重算、LLM 重排、规则回退 | — | claimed 2026-11-23 |
| 06 | agent-extraction | 聊天窗、多模态识题提取、确认卡（HITL）、聊天图片 R2 上传 | — | implemented 2026-11-23 (branch epic/p1-06-agent, 待 merge) |
| 07 | print-mode | 列印练习会话、每题 PDF（浏览器打印）、家长批改入轨迹（同一 mutation） | — | planned |
| 08 | community-bank | 公开/私人分享选项、署名展示、顶/踩 | — | planned |

Statuses: planned → claimed \<date\> → shipped \<date\> (PR #N)

Rules: numbers come from this table — `git pull`, read the newest board, take
the next free number. Epic dirs are created when an epic actually starts —
never pre-filed. Frontier and claim rules: `docs/agents/workflow.md`.
Board conventions and ticket format: `docs/agents/issue-tracker.md`.

Lane note (2026-11-23): Lane A = #01 ✅shipped；Lane B = #02 ✅shipped；
Lane C = #03（worktree ../math-champion-p1-03, port 3002）进行中。
