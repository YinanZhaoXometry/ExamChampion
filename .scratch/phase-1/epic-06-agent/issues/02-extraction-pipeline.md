# 02: 提取管线 + 确认卡（HITL）
**What to build:** `features/agent/extraction.ts`：`extractQuestions(imageKeys)` 服务端——vision model structured output（题目数组，spec B3）→ 逐题自检（失败剔除不炸批）→ 标签名映射（spec B6）→ 返回候选数组（**不落库**）；`actions/confirm-extraction.ts`：逐卡确认调 `book.importManual`（book 导出，agent→book 单向边合法）+ user/assistant 消息落库（卡片交互留痕）；`features/agent/components/extraction-card.tsx`（客户端）：紧凑预览（QuestionMarkdown 题干 + 答案 + 标签 chip + 確認添加/捨棄）。vitest：mock provider 测提取 schema 解析、自检剔除路径、标签映射（未知标签置空提示）。
**Blocked by:** 01
**Bound by:** AD-5（瞬态载荷/自检）, AD-7, AD-9；spec B3/B6
**Status:** done 2026-11-23 — 9c8a9b5
- [x] 未经确认的候选绝不写 questions/book_items（代码可见唯一写入点 importManual）
- [x] 自检失败题剔除且用户可见原因
- [x] mock 测试过、npm run spec 绿

## Comments
- `extractQuestions(userId, imageKeys, options)` 比票面多 userId 入参——标签映射要查 `bank.listTags(userId)`（AD-11 查询口径）；options 注入 model/imageUrlOf/listAllTags，mock 测试零 env/db 依赖（bank barrel 会连带加载 db client，import 期即调 env()，故缺省依赖惰性动态 import 解析）。
- 调用入口 Action `actions/extract.ts`（extractFromImages）：票面未列但客户端需要一个 Server Action 触达服务端 vision 调用。
- AI 附件图走 AI SDK 7 `file` 部件（带 mediaType）——`image` 部件已被 SDK 标记弃用（DeprecationWarning 实测）；测试用 data URL，远程 URL 图片在 mock 路径会触发下载挂起。
- 确认留痕粒度：逐卡写一对 user（📷 上传图片识题 + 来源图 keys）/assistant（已确认收录《题名》）消息；同批多卡确认会出现多条相同 user 请求消息——留痕完整优先于去重，v1 接受。
- origin 裁定沿用 importManual/createQuestion 现状（非 admin → 'community'）：spec B3 明文「客户端不可伪造 origin——importManual 内部裁定」；AI 识别题标 `origin='ai'` 需在 importManual 层新增区分入口，v1 未做（create-question.ts 注释的「agent epic 扩展裁定函数」与 spec B3 冲突，按 binding spec 走，留 epic 08/owner 裁定）。
- mock 测试 10 例全过：schema 解析/字段映射、自检剔除（含单题调用异常不炸批）、标签映射（精确同名 + 大小写兜底 + 未知置空提示）、整批失败 `[ai]` 前缀。
