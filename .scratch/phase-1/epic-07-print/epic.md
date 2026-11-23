# Epic 07 — print-mode（列印练习）

Owner's ask (verbatim): “接下来开始规划所有的工作，并且开始并行开搞” — 2026-11-23。
Requirements source: PRD §4.8（FR-29..32），原型 §print 交互基线，spine AD-7/8。

Status: shipped 2026-11-23 — tickets t01 4577bb3 / t02 654e8be / t03 1f459c5（會話/打印視圖/三入口接線；markResult 走 recordAttempt 同一 mutation）；批量重練按鈕留 disabled（FR-21 批量路徑後續 UX）；worktree + branch 已刪

Scope: 列印练习会话（三种入口）、每题分别打印（浏览器打印 v1，FR-30）、
进行中列表与详情（题目/全部答案/PDF）、家长批改入轨迹（与屏幕自报同一 mutation，AD-8）。
Blocks: —。
Dev port: 3002（复用）。
