# 04: 练习 UI——作答自报闭环
**What to build:** `/(user)/practice/[questionId]` 页：策略选择（三策略卡，默认同類變式）→ 变式题卡（QuestionMarkdown 渲染，策略 pill）→「對答案」展开答案解析（QuestionMarkdown）→ 自報 對/錯 大按钮 → Server Action `recordAttempt` → toast（含 streak/threshold 进度或「已消滅」）→「再來一道變式」+「返回」；侧栏小卡显示母题红绿灯（getRecentLights）。母题页面 `/(user)/book` 不在本 epic（book epic 04）；本票只做练习路由。**settings 依赖 stub 规则**：recordAttempt 读 threshold 经 `import { getMasteryThreshold } from "@/features/settings"`——若该导出在本分支尚不存在（Lane B 未合并），创建 `features/settings/index.ts` 最小 stub 并标注 `// STUB: epic-02 owns the real implementation; merge takes Lane B's version`，在票 Comments 记录。
**Blocked by:** 01, 02, 03
**Bound by:** AD-1, AD-7, AD-8（同一 mutation 屏幕路径）; spec B4/B9
**Status:** done 2026-11-23 — 8134cab
- [x] 自报走 recordAttempt 唯一入口（无第二写路径）
- [x] 红绿灯实时更新（revalidate）
- [x] 连 threshold 次触发「已消滅」反馈
- [x] npm run spec 绿（含 settings stub 时 typecheck 仍过）

## Comments
- 2026-11-23（implementer）: **settings stub 不需要**——本分支基（main 7252c30）已含 Lane B 真實導出 `getMasteryThreshold`/`getLightsWindow`（features/settings barrel），直接 import，無 STUB 標記。
- 2026-11-23（implementer）: 策略中文標籤映射落 `features/practice/constants.ts`（client-safe 葉模塊，AD-10 UI 層映射）；「返回」用 `history.back()`。母題無變式時進頁即調 generateForQuestion 先生成（spec B9）；「再來一道變式」再次調同一 Action（池非空輪換復用，池空才新生成）。
- 2026-11-23（implementer）: 紅綠燈實時性：recordAttempt 內 revalidate `/practice/[id]` + `/home`；客戶端自報後本地同步 push 新燈（slice 到窗口）並以 action 返回的 streak/mastered 更新進度卡，justMastered 觸發「已消滅」toast。UI 冒煙：`next build` 綠 + 未登入訪問 307 → /login（會話門禁生效）；登錄態全流程（自報→toast→消滅）留待真機 Google OAuth + 真實 DB + AI_API_KEY 一併驗收（票 02/03 同）。
