# 04: 右栏接线进学习本页
**What to build:** 学习本页右栏占位卡替换为聊天窗（消息流 + QuestionMarkdown 渲染 + 输入框 + 📷 上传 + 候选卡内嵌）；当前选中题目作为上下文随问随答（B4）；窄屏抽屉（Agent 悬浮按钮，NFR-1 降级）；输入框上方软护栏提示行（B7）。book 页 props/事件接线保持 AD-11（路由层组合，agent 组件收 bookId/questionId props）。
**Blocked by:** 02, 03
**Bound by:** AD-7, AD-11; spec B8
**Status:** ready-for-agent
- [ ] 右栏/抽屉双形态（响应式验证）
- [ ] 确认添加后左列出现新题（revalidate）
- [ ] npm run spec 绿；登录态手测清单（发文本/传图/确认一张卡）通过
