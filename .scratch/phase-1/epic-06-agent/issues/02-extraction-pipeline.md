# 02: 提取管线 + 确认卡（HITL）
**What to build:** `features/agent/extraction.ts`：`extractQuestions(imageKeys)` 服务端——vision model structured output（题目数组，spec B3）→ 逐题自检（失败剔除不炸批）→ 标签名映射（spec B6）→ 返回候选数组（**不落库**）；`actions/confirm-extraction.ts`：逐卡确认调 `book.importManual`（book 导出，agent→book 单向边合法）+ user/assistant 消息落库（卡片交互留痕）；`features/agent/components/extraction-card.tsx`（客户端）：紧凑预览（QuestionMarkdown 题干 + 答案 + 标签 chip + 確認添加/捨棄）。vitest：mock provider 测提取 schema 解析、自检剔除路径、标签映射（未知标签置空提示）。
**Blocked by:** 01
**Bound by:** AD-5（瞬态载荷/自检）, AD-7, AD-9；spec B3/B6
**Status:** ready-for-agent
- [ ] 未经确认的候选绝不写 questions/book_items（代码可见唯一写入点 importManual）
- [ ] 自检失败题剔除且用户可见原因
- [ ] mock 测试过、npm run spec 绿
