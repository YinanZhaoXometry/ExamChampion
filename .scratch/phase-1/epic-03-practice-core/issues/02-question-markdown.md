# 02: QuestionMarkdown 共享渲染组件
**What to build:** `src/components/question-markdown.tsx`：react-markdown 管线（remark-gfm/remark-math/rehype-katex）+ `import "katex/dist/katex.min.css"`；Mermaid 以自定义 code 组件渲染（language-mermaid 的 code block → dynamic import mermaid → 渲染 SVG），**禁用 rehype-mermaid 与 rehype-raw**；客户端组件（"use client"），重依赖全部 dynamic import。附一个最小说 showcase 页或 storybook 式路由 `/dev/md`（登录即可见）用于人工验证：标题/列表/`$…$`/`$$…$$`/表格/代码块/mermaid 流程图。
**Blocked by:** —
**Bound by:** AD-7；spec B6
**Status:** ready-for-agent
- [ ] 三种内容面（题卡/答案/聊天）都将复用本组件——props 不含渲染管线开关
- [ ] 破坏性输入（`<script>` 裸 HTML）不执行（react-markdown 默认转义，勿加 rehype-raw）
- [ ] npm run spec 绿；/dev/md 人工核验清单通过
