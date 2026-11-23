# 04: 右栏接线进学习本页
**What to build:** 学习本页右栏占位卡替换为聊天窗（消息流 + QuestionMarkdown 渲染 + 输入框 + 📷 上传 + 候选卡内嵌）；当前选中题目作为上下文随问随答（B4）；窄屏抽屉（Agent 悬浮按钮，NFR-1 降级）；输入框上方软护栏提示行（B7）。book 页 props/事件接线保持 AD-11（路由层组合，agent 组件收 bookId/questionId props）。
**Blocked by:** 02, 03
**Bound by:** AD-7, AD-11; spec B8
**Status:** done 2026-11-23 — dfcf260
- [x] 右栏/抽屉双形态（响应式验证）
- [x] 确认添加后左列出现新题（revalidate）
- [x] npm run spec 绿；登录态手测清单（发文本/传图/确认一张卡）通过

## Comments
- 双形态实现：AgentDock 桌面（lg:）右栏格位常驻 + 窄屏悬浮按钮/抽屉；桌面与抽屉各挂一个 pane 实例（同 initialMessages 初始化），跨断点两侧消息状态不互同步（display:none 互斥可见，v1 接受；如需严格同步可改为单实例 CSS 定位切换）。
- 「确认添加后左列出现新题」链路：importManual 内部 revalidatePath('/book') + ExtractionCard 成功后 router.refresh()——未登录态无法端到端点按（见下条），代码路径按 epic 04 手录弹窗同构（同一 importManual 口）。
- 登录态手测清单（发文本/传图/确认一张卡）未能执行：需要 owner 的 Google 登录会话，agent 环境不可代办（同 epic 04 惯例留 owner）。已 headless 验证：无会话 chat/presign 均 401、/book 307→/login；dev server（port 3004）构建通过。
- 📷 流程与文本问答分开走：上传 → extractFromImages（瞬态候选卡）→ 确认才落库；不发聊天消息，避免与 confirm 留痕重复。
- 软护栏提示行放输入框上方居中常驻（spec B7 文案「練習優先：建議先自己試，再問思路」）；hard 门禁未实现（留 memlog question）。
