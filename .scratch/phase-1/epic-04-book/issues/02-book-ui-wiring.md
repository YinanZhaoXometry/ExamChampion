# 02: 三栏主战场 UI 与导入接线
**What to build:** `/(user)/book` 页（NFR-1 旗舰）：左列（默认本标题+进度条+筛选 全部/未掌握/已消滅 + 题卡：标题/标签 chip/红绿灯/徽章/移出按钮）+ 中栏详情（QuestionMarkdown 题干、答案解析 details 折叠、最近作答窗口、streak/threshold 进度、⚡單題死磕按钮跳 practice 路由）+ 右栏 Agent 占位卡（spec B10）。筛选用 URL searchParams。路由层组合：isInBook 集合传 bank 浏览页徽章（接 Lane A 的 inBookIds props，spec B8/B9）；首页推荐卡「加入學習本」接真（改 Lane B 卡片 prop 调 book.addToBook）。学习本入口进导航（layout nav 或 home hero 按钮）。「批量重練」「🖨️ 列印練習」disabled 占位（spec B7）。
**Blocked by:** 01
**Bound by:** AD-1, AD-7, AD-11；spec B6/B7/B8/B9/B10
**Status:** ready-for-agent
- [ ] 三栏 ≥1024px、窄屏降级单列（响应式验证）
- [ ] 匯入/加入按鈕接 addToBook 真动作（首页+题库两处）
- [ ] 已在學習本徽章显示真数据
- [ ] 详情用 QuestionMarkdown 渲染（含数学公式样例手测）
- [ ] npm run spec 绿
