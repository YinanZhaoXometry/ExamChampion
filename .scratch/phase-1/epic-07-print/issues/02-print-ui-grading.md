# 02: 列表页 + 详情 + 打印视图 + 批改 UI
**What to build:** `/print` 列表页（spec B6 会话卡）+ `/print/[sessionId]` 详情（题目卡：序号/标签/QuestionMarkdown 题干/答案 details + 「顯示全部答案」总开关/批改按钮 對/錯（含改判）/📄 第 N 題打印（?only=ordinal）/📚 合訂列印/完成練習）；打印视图 `@media print`（spec B3/B7：每题一节 page-break、题头/作答区/批改页脚、隐藏外壳）；答完题数/进度条。
**Blocked by:** 01
**Bound by:** AD-7（QuestionMarkdown）, AD-8; spec B3/B5/B6/B7
**Status:** ready-for-agent
- [ ] 打印预览每题独立一页、外壳隐藏（浏览器打印预览人工核验）
- [x] 批改后红绿灯/掌握即时更新（revalidate，与屏幕自报同源）
- [x] 全批改自动 done；npm run spec 绿

## Comments

- v1 打印=客户端 window.print()（用户拍板，spec B3）：无服务端 PDF。
  `?only=<ordinal>` 進頁自動觸發一次打印 + 卡片「📄 第 N 題列印」鏈接；
  「📚 合訂列印」用客戶端狀態覆寫 only 過濾、整冊打印（含從單題頁一鍵切全冊）。
- 外殼隱藏走 Tailwind print: 變體（殼 print:hidden、#print-sheet hidden
  print:block）+ globals.css @page A4 margin 14mm（spec B7）；每題一節
  break-after-page（末題除外），作答區 min-h 380px 虛線框。
- 「顯示全部答案」用受控 `open={showAll}` 總開關 + 逐題 details 原生摺疊
  （React 不覆寫未變更 prop，單題手動開合不被打斷）。
- 題卡紅綠燈/連對來自 practice.getRecentLights/getMastery（窗口取 settings），
  markResult 成功後 router.refresh() 同源刷新；全部批改 → status='done'
  （派生態，詳情頁 status||derivedDone 並讀）。
- 打印預覽人工核驗（dev :3002 → /print/[id]）留給 owner：無頭環境驅動不了
  打印對話框；已驗證路由編譯與登錄門（307→/login）。
- spec 綠，commit `t02:`。
