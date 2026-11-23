# 03: 入口接线——book 批量 + bank 单题
**What to build:** book 左列批量勾选激活：底部浮条「🖨️ 生成列印練習」→ print.createSession(book 选题) → 跳 /print/[id]；bank 浏览页每行「🖨️ 列印」按钮（Lane A 留的占位）→ createSession([单题])；print 列表页选题器（「全選未掌握」= 未掌握题全选 + 手动勾选清单）。路由层组合（print→book/bank 单向）。
**Blocked by:** 02
**Bound by:** AD-11; spec B2
**Status:** ready-for-agent
- [ ] 三入口全部可达 createSession
- [ ] 无 print→book 之外的 book 文件改动（除激活 disabled 按钮）
- [ ] npm run spec 绿
