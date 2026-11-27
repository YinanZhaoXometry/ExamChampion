import connection from "next";
import Link from "next/link";
import { asc, eq, sql } from "drizzle-orm";

import { db } from "@/db";
import { PinyinInput, Tianzige } from "@/features/sheet/components";
import { layoutSheet } from "@/features/sheet/layout";
import { printSessionItems, printSessions } from "@/features/sheet/schema";

/**
 * The print preview (issues 01/03/04): the session's items paginated by
 * `layoutSheet` — one A4 page section per page, ten blocks in a 2×5 grid —
 * with the model 生字詞 in box one of each 田字格 row and a correctable
 * pinyin input per block (FR-5). Print CSS lives in globals.css.
 */
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function PrintPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!UUID_RE.test(id)) {
    return <NotFound />;
  }

  const [session] = await db
    .select()
    .from(printSessions)
    .where(eq(printSessions.id, id));
  if (!session) {
    return <NotFound />;
  }

  const items = await db
    .select()
    .from(printSessionItems)
    .where(eq(printSessionItems.sessionId, id))
    .orderBy(sql`${printSessionItems.itemIndex}::int`);
  const pages = layoutSheet(items);

  return (
    <div className="min-h-screen bg-[#f6f7fb]">
      <div className="print-hidden mx-auto max-w-4xl px-6 py-4">
        <Link href="/list" className="text-sm text-[#64748b] hover:text-[#1e293b]">
          返回字庫
        </Link>
        <p className="mt-1 text-xs text-[#94a3b8]">
          用瀏覽器的列印功能（⌘P）列印這張練習紙；A4、直向。拼音可直接改，離開欄位即保存。
        </p>
      </div>
      <div className="print-sheet mx-auto max-w-3xl bg-white p-6">
        {pages.map((page) => (
          <section key={page.pageNumber} className="break-after-page last:break-after-auto">
            <div className="grid grid-cols-2 grid-rows-5 gap-4">
              {page.blocks.map((item) => (
                <div key={item.id} className="break-inside-avoid">
                  <PinyinInput itemId={item.id} initialPinyin={item.pinyin} />
                  <div className="mt-1 grid grid-cols-4 gap-1.5">
                    <Tianzige char={item.text} />
                    <Tianzige />
                    <Tianzige />
                    <Tianzige />
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="min-h-screen bg-[#f6f7fb] p-6">
      <p className="text-sm text-[#64748b]">找不到這份練習紙</p>
      <Link href="/list" className="text-sm text-[#4f46e5]">
        返回字庫
      </Link>
    </div>
  );
}
