# 03: 学生端——题库浏览页
**What to build:** `/bank` 页（面向所有登录用户）：年级/知识点筛选、题目列表（标题、标签 chip、来源 ⭐官方/👤署名、已在学习本徽章**占位**——book epic 未建，此票只留 props 接口）。「＋匯入學習本」按钮 disabled 并标注“学习本上线后可用”（FR-33 完整版归 book epic）。数据经 bank queries（公开读：visibility='public' AND status='active'）。
**Blocked by:** 01
**Bound by:** AD-9, AD-11；spec B5/B8
**Status:** done 2026-11-23 — eef27cc on epic/p1-01-bank-foundation
- [ ] 筛选（年级/知识点）走 URL searchParams（可分享、刷新稳定）
- [ ] 只读公开且 active 的题；removed 永不出现
- [ ] 匯入按钮 disabled 态 + 文案占位
- [ ] npm run spec 绿

## Comments

- 2026-11-23 (t03 agent): 路由落在 `src/app/(user)/bank/page.tsx`（架構 seed 的 (user) 路由組），頂層維持現有 `src/app/page.tsx` 不動。
- 2026-11-23 (t03 agent): 「已在學習本」徽章以 `BankQuestionList` 的 `inBookIds?: ReadonlySet<string>` props 接口佔位——本票不傳、徽章永不出現；book epic 落地後由路由層經 book 導出面計算傳入（AD-11 組合點）。
- 2026-11-23 (t03 agent): 署名顯示名經 `auth.getUserDisplayNames` 在路由層組合（AD-11，bank 不直讀 user 表）；uploader 不在映射時 OriginBadge 退回「社群」字樣。
- 2026-11-23 (t03 agent): 篩選參數容錯——URL 中不存在/過期的標籤 id 視為未篩選（chip 不高亮、列表不誤空）；同維多值取第一個。
- 2026-11-23 (t03 agent): 頂/踩計數一併展示（FR-36/B5，數據已在 listBankQuestions 返回）；投票 UI 仍歸 Epic 08，本票只讀數。
- 2026-11-23 (t03 agent): 手測範圍同 01/02：無真實 DB/OAuth，已驗證 `npm run spec` 綠、`next build` 通過（/bank 註冊為動態路由）、dev 冒煙（未帶會話 /bank 與帶參 URL 均 307 → /login，proxy 門禁生效）。
