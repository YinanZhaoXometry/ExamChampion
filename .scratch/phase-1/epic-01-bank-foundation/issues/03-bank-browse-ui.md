# 03: 学生端——题库浏览页
**What to build:** `/bank` 页（面向所有登录用户）：年级/知识点筛选、题目列表（标题、标签 chip、来源 ⭐官方/👤署名、已在学习本徽章**占位**——book epic 未建，此票只留 props 接口）。「＋匯入學習本」按钮 disabled 并标注“学习本上线后可用”（FR-33 完整版归 book epic）。数据经 bank queries（公开读：visibility='public' AND status='active'）。
**Blocked by:** 01
**Bound by:** AD-9, AD-11；spec B5/B8
**Status:** ready-for-agent
- [ ] 筛选（年级/知识点）走 URL searchParams（可分享、刷新稳定）
- [ ] 只读公开且 active 的题；removed 永不出现
- [ ] 匯入按钮 disabled 态 + 文案占位
- [ ] npm run spec 绿
