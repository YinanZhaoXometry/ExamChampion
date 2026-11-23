# Epic 04 spec — book

Grill output。已读：spine（AD-7/8/9/11）、PRD §4.4、AGENTS.md、原型交互基线。
前置事实：bank（Lane A）与 practice（Lane C）真实导出已在 main；bank 浏览页留有
`inBookIds` props 占位（Lane A t03）；首页推荐卡有 disabled 匯入按钮（Lane B t03）。

| # | 决策 | 理由 |
|---|---|---|
| B1 | `books(id, user_id, name, created_at)` + `book_items(book_id, question_id→questions RESTRICT, added_at, unique(book_id,question_id))`——引用行不复制（AD-9） | FR-10 多本 [A1]、FR-15 移出保留轨迹 |
| B2 | 首 visit 自动建默认本「我的學習本」（getOrCreateDefaultBook）；v1 重命名 UI 可后置，多本以列表占位 | [A1] 最低可用 |
| B3 | 导入动作 `addToBook(questionIds)`（去重幂等）；手录 `importManual(input)` 组合：bank.createQuestion（origin='community'、私人，AD-9 服务端裁定）→ book_items 插入（book→bank 单向边合法） | FR-11 三渠道之 1/2；渠道 3（AI）归 epic 06 |
| B4 | 移出 = 删 book_items 行，question/attempts 不动（FR-15） | AD-8 append-only |
| B5 | 红绿灯与掌握徽章只经 practice 导出（getRecentLights/getMastery）消费；book 不自行推导 | AD-8 唯一推导者（对抗评审 F7） |
| B6 | 题目详情用 QuestionMarkdown（AD-7），答案/解析 `details` 折叠 + 「先獨立完成」提示；阈值进度条 streak/threshold（settings.getMasteryThreshold） | FR-12/13、原型 |
| B7 | 批量勾选 UI 保留，「批量重練」「🖨️ 列印練習」按钮 disabled 占位（epic 07 接线）——避免本 epic 造跨页练习队列 | FR-21 批量路径、控制范围 |
| B8 | bank 浏览「＋匯入學習本」与首页推荐「加入學習本」接真：路由层取 isInBook 集合传入（Lane A 预留 props / Lane B 卡片改 prop） | FR-33、AD-11 路由层组合 |
| B9 | 已在學習本徽章 = isInBook 集合驱动（真数据替换占位文案） | FR-36 部分、Lane A t03 契约 |
| B10 | 右栏 Agent 占位卡（「學習助理隨 Agent 功能上線」）+ 移动端抽屉按钮 disabled；窄屏降级单列 | NFR-1、epic 06 接手 |

Slice: 01（schema+actions/queries）→ 02（三栏 UI+接线）→ 03（手录弹窗）。
