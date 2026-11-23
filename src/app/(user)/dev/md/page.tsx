import { headers } from "next/headers";
import { redirect } from "next/navigation";

import QuestionMarkdown from "@/components/question-markdown";

import { auth } from "@/lib/auth";

export const instant = false;

/**
 * /dev/md 最小 showcase（ticket 02）：登錄即可見的人工核驗頁——
 * 標題 / 列表 / 行內數學 / 顯示數學 / 表格 / 代碼塊 / mermaid 流程圖 /
 * 裸 HTML 轉義（`<script>` 不執行）。僅用於驗收 QuestionMarkdown，非產品路由。
 */
const SHOWCASE_MARKDOWN = `## 一、雞兔同籠（標題樣例）

今有雉兔同籠，上有 \`35\` 頭，下有 \`94\` 足，問雉兔各幾何？

**已知：**
1. 頭共 $h$ 個
2. 腳共 $f$ 隻

設雞 $x$ 隻、兔 $y$ 隻，則：

$$x + y = 35, \\quad 2x + 4y = 94$$

解得 $x = 23$、$y = 12$。驗證：$23 + 12 = 35$，$46 + 48 = 94$ ✓

## 二、表格（GFM）

| 策略 | 要點 | 難度 |
| --- | --- | --- |
| 數值替換 | 只換核心數值 | ★ |
| 同類變式 | 同思路換場景 | ★★ |
| 進階拔高 | 隱蔽條件/嵌套考點 | ★★★ |

## 三、代碼塊

\`\`\`python
def solve(heads, legs):
    rabbits = (legs - 2 * heads) / 2
    return heads - rabbits, rabbits
\`\`\`

## 四、Mermaid 流程圖

\`\`\`mermaid
graph LR
  A[讀題] --> B{找等量關係}
  B --> C[設未知數]
  C --> D[列方程]
  D --> E[解方程]
  E --> F[驗算]
\`\`\`

## 五、裸 HTML 須原樣轉義（不執行）

下面這行應以純文本顯示，而不是彈窗：

<script>alert("不應出現此彈窗")</script>

> 另測一個 <img src=x onerror="alert(1)"> 行內裸標籤——同樣應原樣轉義。
`;

export default async function DevMarkdownPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  return (
    <main className="mx-auto min-h-screen w-full max-w-3xl bg-[#f6f7fb] px-6 py-10">
      <h1 className="mb-1 text-2xl font-extrabold text-[#1e293b]">
        QuestionMarkdown 核驗頁
      </h1>
      <p className="mb-6 text-sm text-[#64748b]">
        人工核驗清單：標題 / 列表 / 行內數學 $…$ / 顯示數學 $$…$$ / 表格 /
        代碼塊 / mermaid 流程圖（SVG 而非源碼）/ 裸 HTML 原樣轉義不執行。
      </p>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <QuestionMarkdown markdown={SHOWCASE_MARKDOWN} />
      </section>
    </main>
  );
}
