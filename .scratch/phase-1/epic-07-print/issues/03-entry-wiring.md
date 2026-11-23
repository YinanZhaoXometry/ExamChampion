# 03: 入口接线——book 批量 + bank 单题
**What to build:** book 左列批量勾选激活：底部浮条「🖨️ 生成列印練習」→ print.createSession(book 选题) → 跳 /print/[id]；bank 浏览页每行「🖨️ 列印」按钮（Lane A 留的占位）→ createSession([单题])；print 列表页选题器（「全選未掌握」= 未掌握题全选 + 手动勾选清单）。路由层组合（print→book/bank 单向）。
**Blocked by:** 02
**Bound by:** AD-11; spec B2
**Status:** ready-for-agent
- [x] 三入口全部可达 createSession
- [x] 无 print→book 之外的 book 文件改动（除激活 disabled 按钮）
- [x] npm run spec 绿

## Comments

- 「bank 浏览页每行🖨️列印（Lane A 留的占位）」：學生端 /bank 列表實際**沒有**
  既有列印佔位（Lane A 留的佔位在 admin question-table）。最小合理call：給
  BankQuestionList 加 `printButton` render slot（同 importButton 模式，AD-11：
  bank 不 import print，組合歸路由層），由 /bank 頁注入 print.QuickPrintButton。
  admin 表的佔位按鈕未動（admin 控制台不屬 FR-29 三入口）。
- book 勾選態放在路由層新客戶端組件 `src/app/(user)/book/batch-print.tsx`
  （Provider + 勾選框 + 側欄按鈕）：book feature 文件只動 page.tsx 激活
  disabled 控件；底部浮條「🖨️ 生成列印練習」為主觸發，側欄按鈕同動作。
  「批量重練」按鈕維持 disabled（非列印入口，不在本票範圍）。
- 選題器（入口③）清單來源 = 默認學習本條目（book.getBookQuestions 的
  mastered 口徑，與 /book「未掌握」篩選一致）；本外的題不在清單（最小合理，
  日後可擴展題庫全量）。/print 頁路由層組合 book+print（AD-11）。
- print→book/bank 邊只發生在 app 路由層與 print→practice/settings 導出面，
  無 feature↔feature 反向 import。
- spec 綠，commit `t03:`。
