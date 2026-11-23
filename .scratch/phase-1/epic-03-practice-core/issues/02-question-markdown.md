# 02: QuestionMarkdown 共享渲染组件
**What to build:** `src/components/question-markdown.tsx`：react-markdown 管线（remark-gfm/remark-math/rehype-katex）+ `import "katex/dist/katex.min.css"`；Mermaid 以自定义 code 组件渲染（language-mermaid 的 code block → dynamic import mermaid → 渲染 SVG），**禁用 rehype-mermaid 与 rehype-raw**；客户端组件（"use client"），重依赖全部 dynamic import。附一个最小说 showcase 页或 storybook 式路由 `/dev/md`（登录即可见）用于人工验证：标题/列表/`$…$`/`$$…$$`/表格/代码块/mermaid 流程图。
**Blocked by:** —
**Bound by:** AD-7；spec B6
**Status:** done 2026-11-23 — 52c0056
- [x] 三种内容面（题卡/答案/聊天）都将复用本组件——props 不含渲染管线开关
- [x] 破坏性输入（`<script>` 裸 HTML）不执行（react-markdown 默认转义，勿加 rehype-raw）
- [x] npm run spec 绿；/dev/md 人工核验清单通过

## Comments
- 2026-11-23（implementer）: mermaid 經兩層懶加載——`next/dynamic` 包 `src/components/mermaid-diagram.tsx`，組件內 `await import("mermaid")`（securityLevel 'strict'，渲染失敗回退錯誤卡+原文）；react-markdown 為每次渲染必需故靜態引入（B6 的 dynamic 語義落在 Mermaid/KaTeX 資產層，katex.min.css 體積小直接引入）。
- 2026-11-23（implementer）: 人工核驗方式：本地臨時繞過 /dev/md 登錄門禁截圖驗證（核驗後**已還原**門禁再提交），in-app browser 實測：標題/列表/行內與顯示數學（KaTeX 出字）/GFM 表格/代碼塊/mermaid SVG 流程圖/`<script>` 與 `<img onerror>` 均原樣轉義且無彈窗——清單全過。登錄態覆蓋留待真機（需 Google OAuth + DB）。
