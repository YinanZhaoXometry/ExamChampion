# Epic 03 — practice-core（练习核心）

Owner's ask (verbatim): “接下来开始规划所有的工作，并且开始并行开搞” — 2026-11-23。
Requirements source: PRD final §4.6–4.7（FR-21..28）+ §4.4 FR-13/14 红绿灯与掌握判定，
spine AD-5/7/8（`_bmad-output/initiative-math-champion/architecture-math-champion/architecture-math-champion.md`）。

Status: shipped 2026-11-23 — tickets t01 d15c563 / t02 52c0056 / t03 cbedea9 / t04 8134cab；merger 整合：test gate 注册（4 gates）+ AD-8 閾值重算路由層組合接線（settings/actions 組合檔）；worktree + branch 已刪

Scope: AD-8 掌握状态机（纯函数核 + 事务包装 + append-only attempts）、
QuestionMarkdown 共享渲染组件（AD-7）、三策略 AI 变式生成（AD-5）、练习作答自报 UI。
Blocks: 04,05,06,07。
Route: 需求已由 PRD+spine 固定 → 直接 slice → build。
Dev port: 3002（Lane C）。
Notes: vitest 随本 epic 引入；「test」gate 注册进 spec 链由 merger 在 epic 收尾
一次完成（避免与 Lane B 的 package.json/AGENTS.md 行冲突）。
