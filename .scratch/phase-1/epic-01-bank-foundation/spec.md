# Epic 01 spec — bank-foundation

Grill output。已读：spine（AD-3/9/11）、PRD §4.2/§4.9、AGENTS.md。

| # | 决策 | 理由 |
|---|---|---|
| B1 | `tags` 表：`kind: 'grade'\|'topic'`、`name` unique(kind,name)；题目↔标签 = `question_tags` join；题目多标签 | PRD FR-4 两级标签体系、可多打 |
| B2 | `questions` 列：`id, title, body_md, answer_md, analysis_md, visibility('private'\|'public'), origin('official'\|'community'\|'ai'), uploader_id→user, status('active'\|'removed'), deleted_at, created_at, updated_at` | AD-9 唯一注册表；软删守 AD-8 |
| B3 | `votes`：`(user_id, question_id)` unique、`value: 1\|-1`；本 epic 建表不建 UI | Epic 08 复用 |
| B4 | **`createQuestion(input)` 是唯一写入口**：`origin/uploader_id/visibility 默认/status` 全部服务端裁定，客户端载荷不得传入这三个字段；管理端、手录、AI 确认、公开分享都是它的调用方 | AD-9 防伪造 |
| B5 | queries 一律带 `userId` 入参过滤（AD-11）；`listBankQuestions` 返回 `{id,title,tags,origin,uploader,upCount,downCount}` | NFR-4 执行点 |
| B6 | 管理端删除 = 软删（status removed），不物理删 | AD-8 append-only 轨迹 + RESTRICT |
| B7 | 本 epic 不引测试框架（practice epic 03 引 vitest）；可验证性 = npm run spec + 页面手测清单 | Spine Deferred 测试策略 |
| B8 | UI 繁體中文硬编码；样式沿用原型的视觉基调（浅底、圆角卡、红绿圆灯） | AD-10、原型为交互基线 |
| B9 | 管理端路由 `/admin`：layout 里 `auth.api.getSession()` 复查 role（proxy 只查会话存在性） | AD-4 两层门禁 |

Slice: issues/01（数据层+createQuestion+queries）→ issues/02（管理端 UI）→ issues/03（学生端浏览）。
