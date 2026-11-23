# 03: 手动录入弹窗
**What to build:** 学习本页「手動錄入」弹窗：标题/年级（bank.listTags kind=grade）/知識點（kind=topic）/题干 Markdown（textarea + 提示支援 LaTeX）/答案/解析 → importManual（提交后进左列，isNew 徽章态）。**公開/私人**：v1 固定私人，toggle disabled + 「公開分享隨社群功能上線」提示（FR-34 完整版归 epic 08）。
**Blocked by:** 02
**Bound by:** AD-1, AD-9（唯一写入口）; spec B3
**Status:** ready-for-agent
- [ ] 提交走 importManual（题库同步出现该题？否——私人题不入公开题库列表，仅本人可见）
- [ ] 年级/知识点选择来自 bank.listTags 真实标签
- [ ] 公开 toggle disabled + 提示文案
- [ ] npm run spec 绿
