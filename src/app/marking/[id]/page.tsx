import Link from "next/link";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { KindChip } from "@/features/sheet/components";
import { printSessions } from "@/features/sheet/schema";
import { MarkingView } from "@/features/sheet/marking-view";
import { getSessionItems } from "@/features/sheet/queries";

/**
 * The marking view (stage-1 slices 01/02; phase 4 issue 02 adds the kind
 * chip): tap rows the child still got wrong, then 完成批改 applies RULE-3.
 * Already-marked sessions render read-only.
 */
export default async function MarkingSessionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [session] = await db
    .select()
    .from(printSessions)
    .where(eq(printSessions.id, id));
  const items = await getSessionItems(id);
  const markedAt = session.markedAt
    ? session.markedAt.toLocaleString("zh-HK")
    : null;

  if (!session) {
    return (
      <div className="min-h-screen bg-[#f6f7fb] p-6">
        <p className="text-sm text-[#64748b]">找不到這份練習記錄</p>
        <Link href="/marking" className="text-sm text-[#4f46e5]">
          返回批改
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f7fb]">
      <header className="border-b border-[#e2e8f0] bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <h1 className="flex items-center gap-3 text-lg font-extrabold text-[#1e293b]">
            批改
            <KindChip kind={session.kind} />
          </h1>
          <Link href="/marking" className="text-sm text-[#64748b] hover:text-[#1e293b]">
            返回批改列表
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-6 py-6">
        <MarkingView
          sessionId={session.id}
          marked={session.status === "marked"}
          markedAt={markedAt}
          items={items.map((item) => ({
            id: item.id,
            text: item.text,
            pinyin: item.pinyin,
            state: item.state ?? "not_known",
          }))}
        />
      </main>
    </div>
  );
}
