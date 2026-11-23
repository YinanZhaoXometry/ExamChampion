# Epic 07 spec — print-mode

已读：spine AD-7/8、PRD §4.8、原型 §print、AGENTS.md。

| # | 决策 | 理由 |
|---|---|---|
| B1 | `print_sessions(id, user_id, title, session_date date, status 'in_progress'\|'done', created_at)` + `print_session_items(session_id→RESTRICT, question_id→RESTRICT, ordinal int, result nullable 'G'\|'R', graded_at)`——print feature 所有 | FR-29 会话模型 |
| B2 | 三入口创建：book 批量勾选（接 epic 04 预留的批量 UI，disabled 按钮激活）、bank 单题「🖨️ 列印」、print 页选题器（含「全選未掌握」快选）。print→book/bank 单向边（barrel 导出），反向不存在 | FR-29；AD-11 |
| B3 | PDF = 浏览器打印（用户已拍板 v1）：`/print/[sessionId]` 详情页含打印视图——每题一节（page-break）：题头（Math Champion · 第 N/M 题 · 日期）、题干（QuestionMarkdown，打印样式适配）、虚线大作答区、页脚「家長批改 □對 □錯 簽名」。`?only=<ordinal>` 打印单题；无参打印全册（每题仍独立一页） | FR-30；web-verify 结论（客户端打印保真度最高） |
| B4 | 批改 `markResult(sessionId, questionId, result)`：**先调 practice recordAttempt（与屏幕自报同一 Server Action、同一事务——AD-8 唯一 mutation），再写 session_items.result**；全部题批改完 → status='done' | FR-32、AD-8（对抗评审 F15：完成态是派生） |
| B5 | 「👁️ 顯示全部答案」toggle + 逐题 details 折叠（QuestionMarkdown） | FR-31 |
| B6 | `/print` 列表页：会话卡（标题/日期/题数/已批改 n/total/状态 badge）→ 进入详情；详情页头部：返回/顯示全部答案/📚合訂列印（= 打印全册）/完成練習 | 原型 §print |
| B7 | 打印样式：`@media print` 下隐藏 app 外壳仅渲染 #print-sheet；A4 友好（作答区 min-height、虚线边框）；打印按钮触发 window.print() | 原型已验证的 CSS 方案 |

Slice: 01（schema+actions+queries）→ 02（列表页+详情+打印视图+批改）→ 03（book/bank 入口接线）。
