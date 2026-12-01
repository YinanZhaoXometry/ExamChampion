import type { Metadata } from "next";
import Link from "next/link";

import { requirePageUser, type SignedInUser } from "@/features/auth/session";
import { KindChip } from "@/features/sheet/components";
import { MarkingView } from "@/features/sheet/marking-view";
import { getSession, getSessionItems } from "@/features/sheet/queries";

import { AppHeader } from "../../_components/app-header";

// A blocking route (Cache Components): nothing can show before the session is
// known, so the page is rendered whole per request instead of streaming a
// shell first. Without this Next warns, in dev, about uncached data during
// prerendering on every request.
export const instant = false;

// The tab reads the screen's name under the root layout's template (phase 7 issue 04).
export const metadata: Metadata = { title: "批改" };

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
    return <NotFound user={user} />;
  }

  const items = await getSessionItems(id, user.id);
  const markedAt = session.markedAt
    ? session.markedAt.toLocaleString("zh-HK")
    : null;

  return (
    <div className="min-h-screen bg-[#f6f7fb]">
      <AppHeader
        title={
          <>
            批改
            <KindChip kind={session.kind} />
          </>
        }
        user={user}
      />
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

/** Another user's Sheet, or none: the line stays, inside the shell (phase 7). */
function NotFound({ user }: { user: SignedInUser }) {
  return (
    <div className="min-h-screen bg-[#f6f7fb]">
      <AppHeader title="批改" user={user} />
      <main className="mx-auto max-w-4xl px-6 py-6">
        <p className="text-sm text-[#64748b]">找不到這份練習記錄</p>
        <Link href="/marking" className="mt-2 inline-block text-sm text-[#4f46e5]">
          返回批改
        </Link>
      </main>
    </div>
  );
}
