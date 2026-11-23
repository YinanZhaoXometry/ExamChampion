# 04: 练习 UI——作答自报闭环
**What to build:** `/(user)/practice/[questionId]` 页：策略选择（三策略卡，默认同類變式）→ 变式题卡（QuestionMarkdown 渲染，策略 pill）→「對答案」展开答案解析（QuestionMarkdown）→ 自報 對/錯 大按钮 → Server Action `recordAttempt` → toast（含 streak/threshold 进度或「已消滅」）→「再來一道變式」+「返回」；侧栏小卡显示母题红绿灯（getRecentLights）。母题页面 `/(user)/book` 不在本 epic（book epic 04）；本票只做练习路由。**settings 依赖 stub 规则**：recordAttempt 读 threshold 经 `import { getMasteryThreshold } from "@/features/settings"`——若该导出在本分支尚不存在（Lane B 未合并），创建 `features/settings/index.ts` 最小 stub 并标注 `// STUB: epic-02 owns the real implementation; merge takes Lane B's version`，在票 Comments 记录。
**Blocked by:** 01, 02, 03
**Bound by:** AD-1, AD-7, AD-8（同一 mutation 屏幕路径）; spec B4/B9
**Status:** ready-for-agent
- [ ] 自报走 recordAttempt 唯一入口（无第二写路径）
- [ ] 红绿灯实时更新（revalidate）
- [ ] 连 threshold 次触发「已消滅」反馈
- [ ] npm run spec 绿（含 settings stub 时 typecheck 仍过）
