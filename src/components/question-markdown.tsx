"use client";

import "katex/dist/katex.min.css";

import dynamic from "next/dynamic";
import { isValidElement } from "react";
import ReactMarkdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";

/**
 * QuestionMarkdown（AD-7 / spec B6）：全站唯一 Markdown 渲染組件——
 * 題卡 / 答案 / 聊天三種內容面都復用本組件，props 不含渲染管線開關。
 * 管線：remark-gfm + remark-math + rehype-katex + 全局 katex.min.css；
 * Mermaid 以自定義 language-mermaid 代碼塊渲染器 next/dynamic 懶加載
 * （**不用** rehype-mermaid——其默認依賴 Playwright）；**不加 rehype-raw**
 * （react-markdown 默認轉義裸 HTML，如 `<script>` 原樣展示不執行，安全默認）。
 */
const MermaidDiagram = dynamic(() => import("@/components/mermaid-diagram"), {
  loading: () => (
    <div className="my-4 animate-pulse rounded-lg bg-slate-100 p-6 text-center text-sm text-slate-400">
      圖表載入中……
    </div>
  ),
});

type QuestionMarkdownProps = {
  /** 題目內容 Markdown 源文（CommonMark + GFM + `$…`/`$$…` 數學塊）。 */
  markdown: string;
  className?: string;
};

export default function QuestionMarkdown({
  markdown,
  className,
}: QuestionMarkdownProps) {
  return (
    <div className={className ? `question-markdown ${className}` : "question-markdown"}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          /** mermaid 塊由 code 組件接管，pre 對其免套殼；其餘保留 pre 樣式。 */
          pre: ({ children }) => {
            const child = Array.isArray(children) ? children[0] : children;
            const cls =
              isValidElement(child)
                ? ((child.props as { className?: string }).className ?? "")
                : "";
            if (cls.includes("language-mermaid")) return <>{children}</>;
            return (
              <pre className="my-4 overflow-x-auto rounded-lg bg-slate-900 p-4 text-sm text-slate-100">
                {children}
              </pre>
            );
          },
          code: ({ node, className: cls, children, ...rest }) => {
            void node; // react-markdown 傳入的 AST 節點，不得下傳 DOM
            const raw = String(children);
            if (cls?.includes("language-mermaid")) {
              return <MermaidDiagram code={raw.trim()} />;
            }
            if (!cls && !raw.includes("\n")) {
              // 行內代碼
              return (
                <code
                  className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.9em] text-slate-800"
                  {...rest}
                >
                  {children}
                </code>
              );
            }
            return (
              <code className={cls} {...rest}>
                {children}
              </code>
            );
          },
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
