# 03: 手动录入弹窗
**What to build:** 学习本页「手動錄入」弹窗：标题/年级（bank.listTags kind=grade）/知識點（kind=topic）/题干 Markdown（textarea + 提示支援 LaTeX）/答案/解析 → importManual（提交后进左列，isNew 徽章态）。**公開/私人**：v1 固定私人，toggle disabled + 「公開分享隨社群功能上線」提示（FR-34 完整版归 epic 08）。
**Blocked by:** 02
**Bound by:** AD-1, AD-9（唯一写入口）; spec B3
**Status:** done 2026-11-23 — 44f5cd9
- [x] 提交走 importManual（题库同步出现该题？否——私人题不入公开题库列表，仅本人可见）
- [x] 年级/知识点选择来自 bank.listTags 真实标签
- [x] 公开 toggle disabled + 提示文案
- [x] npm run spec 绿

## Comments

- 年級/知識點為兩個單選下拉（含「不選」），選中的 tagId 併入 `importManual` → `bank.createQuestion` 的 `tagIds`；多選留待有真實需求再加。
- 「新收錄」徽章經 URL `?new=<questionId>`（無狀態、可分享），提交成功後 `router.push(/book?filter=all&q=<id>&new=<id>)`——列表按 addedAt 新→舊排首，詳情同時打開。
- 彈窗選項由路由層從 `bank.listTags` 取好傳入（`{id,name}` 最小面），客戶端不 import bank barrel（會帶入 db）。
- eslint `react-hooks/globals` 把 LaTeX 示例 `$…{i=1}…$` 誤判為變量賦值——示例改字符串字面量承載。
