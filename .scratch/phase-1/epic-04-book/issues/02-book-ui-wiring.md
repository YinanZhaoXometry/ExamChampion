# 02: 三栏主战场 UI 与导入接线
**What to build:** `/(user)/book` 页（NFR-1 旗舰）：左列（默认本标题+进度条+筛选 全部/未掌握/已消滅 + 题卡：标题/标签 chip/红绿灯/徽章/移出按钮）+ 中栏详情（QuestionMarkdown 题干、答案解析 details 折叠、最近作答窗口、streak/threshold 进度、⚡單題死磕按钮跳 practice 路由）+ 右栏 Agent 占位卡（spec B10）。筛选用 URL searchParams。路由层组合：isInBook 集合传 bank 浏览页徽章（接 Lane A 的 inBookIds props，spec B8/B9）；首页推荐卡「加入學習本」接真（改 Lane B 卡片 prop 调 book.addToBook）。学习本入口进导航（layout nav 或 home hero 按钮）。「批量重練」「🖨️ 列印練習」disabled 占位（spec B7）。
**Blocked by:** 01
**Bound by:** AD-1, AD-7, AD-11；spec B6/B7/B8/B9/B10
**Status:** done 2026-11-23 — 94d93df
- [x] 三栏 ≥1024px、窄屏降级单列（响应式验证）
- [x] 匯入/加入按鈕接 addToBook 真动作（首页+题库两处）
- [x] 已在學習本徽章显示真数据
- [ ] 详情用 QuestionMarkdown 渲染（含数学公式样例手测）——代碼已接 QuestionMarkdown（題幹/答案/解析三處）；LaTeX 樣例真機手測留待登入後（同 epic 03 真機冒煙後置）
- [x] npm run spec 绿

## Comments

- bank 列表導入按鈕以 **render slot** 注入：路由層把 book 的客戶端組件 `AddToBookButton` 作 `importButton(questionId)` prop 傳入 `BankQuestionList`（bank 不 import book，對抗 AD-11 明示的 bank⇄book 環）；`inBookIds` 同由路由層 `book.isInBook` 計算傳入。
- 佈局 `lg:grid-cols-[320px_minmax(0,1fr)_260px]`（lg=1024px 斷點，窄屏單列）；篩選/選題/新收錄徽章全走 URL searchParams（`?filter=&q=&new=`），可分享、刷新穩定。
- 批量勾選 checkbox 與「批量重練」「🖨️ 列印練習」均 disabled 佔位（spec B7，epic 07 接線）。
- 首頁原「學習本進度」虛線佔位換為入口卡，頭部導航加「學習本」鏈接；推薦卡「加入學習本」接真（inBook 顯示 ✓ 徽章、無按鈕）。
- 移出按鈕成功後 `router.refresh()`（動態頁 revalidatePath 不觸發重渲染，需客戶端刷新）。
