"use client";

import { useId, useEffect, useState } from "react";

/**
 * Mermaid 圖渲染器（AD-7 / spec B6）：只由 QuestionMarkdown 的
 * language-mermaid 代碼塊經 next/dynamic 懶加載調用——mermaid 體積大，
 * 永不進主 bundle。securityLevel 'strict' 禁止圖內嵌 HTML/點擊回調。
 * 渲染失敗回退為錯誤文案 + 原文，不炸整頁。
 */
export default function MermaidDiagram({ code }: { code: string }) {
  // mermaid 的渲染 id 只接受字母數字，useId 帶 `:` 需清洗。
  const rawId = useId();
  const id = `mmd-${rawId.replace(/[^a-zA-Z0-9]/g, "")}`;
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({ startOnLoad: false, securityLevel: "strict" });
        const { svg: rendered } = await mermaid.render(id, code);
        if (!cancelled) setSvg(rendered);
      } catch (e) {
        if (!cancelled) {
          setSvg(null);
          setError(e instanceof Error ? e.message : "圖表語法無法解析");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [code, id]);

  if (error) {
    return (
      <div className="my-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
        <p className="mb-2 font-semibold">圖表渲染失敗：{error}</p>
        <pre className="overflow-x-auto text-xs whitespace-pre-wrap">{code}</pre>
      </div>
    );
  }

  if (!svg) {
    return (
      <div className="my-4 animate-pulse rounded-lg bg-slate-100 p-6 text-center text-sm text-slate-400">
        圖表載入中……
      </div>
    );
  }

  return (
    <div
      className="my-4 overflow-x-auto rounded-lg bg-white p-3"
      role="img"
      aria-label="Mermaid 圖表"
      // mermaid.render 產出的 SVG（securityLevel 'strict' 下不會攜帶可執行內容）。
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
