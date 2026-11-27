import Link from "next/link";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { Tianzige } from "@/features/sheet/components";
import { printSessionItems, printSessions } from "@/features/sheet/schema";

/**
 * The print preview (issue 01): one block per session item — pinyin line,
 * then the 田字格 row with the model 生字詞 in box one. Print CSS lives in
 * globals.css (@page A4, toolbars hidden); the toolbar is the only chrome.
 */
export default async function PrintPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [session] = await db
    .select()
    .from(printSessions)
    .where(eq(printSessions.id, id));
  const items = await db
    .select()
    .from(printSessionItems)
    .where(eq(printSessionItems.sessionId, id));

  if (!session) {
    return (
      <div className="min-h-screen bg-[#f6f7fb] p-6">
        <p className="text-sm text-[#64748b]">找不到這份練習紙</p>
        <Link href="/list" className="text-sm text-[#4f46e5]">
          返回字庫
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f7fb]">
      <div className="print-hidden mx-auto max-w-4xl px-6 py-4">
        <Link href="/list" className="text-sm text-[#64748b] hover:text-[#1e293b]">
          返回字庫
        </Link>
        <p className="mt-1 text-xs text-[#94a3b8]">
          用瀏覽器的列印功能（⌘P）列印這張練習紙；A4、直向。
        </p>
      </div>
      <div className="print-sheet mx-auto max-w-3xl bg-white p-6">
        {items.map((item) => (
          <div key={item.id} className="mb-6 break-inside-avoid">
            <p className="text-center text-sm tracking-widest text-[#475569]">
              {item.pinyin}
            </p>
            <div className="mt-1 grid grid-cols-4 gap-2">
              <Tianzige char={item.text} />
              <Tianzige />
              <Tianzige />
              <Tianzige />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
