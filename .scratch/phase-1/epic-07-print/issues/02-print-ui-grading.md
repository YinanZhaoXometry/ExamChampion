# 02: 列表页 + 详情 + 打印视图 + 批改 UI
**What to build:** `/print` 列表页（spec B6 会话卡）+ `/print/[sessionId]` 详情（题目卡：序号/标签/QuestionMarkdown 题干/答案 details + 「顯示全部答案」总开关/批改按钮 對/錯（含改判）/📄 第 N 題打印（?only=ordinal）/📚 合訂列印/完成練習）；打印视图 `@media print`（spec B3/B7：每题一节 page-break、题头/作答区/批改页脚、隐藏外壳）；答完题数/进度条。
**Blocked by:** 01
**Bound by:** AD-7（QuestionMarkdown）, AD-8; spec B3/B5/B6/B7
**Status:** ready-for-agent
- [ ] 打印预览每题独立一页、外壳隐藏（浏览器打印预览人工核验）
- [ ] 批改后红绿灯/掌握即时更新（revalidate，与屏幕自报同源）
- [ ] 全批改自动 done；npm run spec 绿
