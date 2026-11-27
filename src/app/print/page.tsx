import Link from "next/link";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { shengzi } from "@/features/list/schema";
import { PrintPicker } from "@/features/sheet/picker";

/**
 * The print picker (slice 02): only 未會 生字詞, grouped by 年級. Selection
 * is client-side until 生成練習紙 persists the session (UX spines IA).
 */
export default async function PrintPickerPage() {
  const rows = await db
    .select({ id: shengzi.id, text: shengzi.text, grade: shengzi.grade })
    .from(shengzi)
    .where(eq(shengzi.state, "not_known"));

  return (
    <div className="min-h-screen bg-[#f6f7fb]">
      <header className="border-b border-[#e2e8f0] bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <h1 className="text-lg font-extrabold text-[#1e293b]">列印練習紙</h1>
          <Link href="/list" className="text-sm text-[#64748b] hover:text-[#1e293b]">
            返回字庫
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-6 py-6">
        <PrintPicker rows={rows} />
      </main>
    </div>
  );
}
