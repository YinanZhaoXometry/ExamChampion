import Link from "next/link";

import { requirePageUser } from "@/features/auth/session";
import { KindChip } from "@/features/sheet/components";
import { MarkingView } from "@/features/sheet/marking-view";
import { getSession, getSessionItems } from "@/features/sheet/queries";

import { AppHeader } from "../../_components/app-header";

// A blocking route (Cache Components): nothing can show before the session is
// known, so the page is rendered whole per request instead of streaming a
// shell first. Without this Next warns, in dev, about uncached data during
// prerendering on every request.
export const instant = false;

/**
 * The marking view (stage-1 slices 01/02; phase 4 issue 02 adds the kind
 * chip): tap rows the child still got wrong, then 完成批改 applies RULE-3.
 * Already-marked sessions render read-only. A signed-out visitor is sent to
 * /login first (phase 5 issue 03, FR-13), and only the signed-in user's own
 * Sheet is found (phase 5 issue 04, FR-14).
 */
export default async function MarkingSessionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requirePageUser(`/marking/${id}`);
  // Another user's Sheet reads as not found; nobody is told whose it is.
  const [session] = await getSession(id, user.id);
  if (!session) {
    return <NotFound />;
  }

  const items = await getSessionItems(id, user.id);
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
      <AppHeader
        title={
          <>
            批改
            <KindChip kind={session.kind} />
          </>
        }
        email={user.email}
      >
        <Link href="/marking" className="text-sm text-[#64748b] hover:text-[#1e293b]">
          返回批改列表
        </Link>
      </AppHeader>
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

function NotFound() {
  return (
    <div className="min-h-screen bg-[#f6f7fb] p-6">
      <p className="text-sm text-[#64748b]">找不到這份練習記錄</p>
      <Link href="/marking" className="text-sm text-[#4f46e5]">
        返回批改
      </Link>
    </div>
  );
}
