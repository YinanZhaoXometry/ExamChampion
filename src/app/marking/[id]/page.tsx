import type { Metadata } from "next";
import Link from "next/link";

import { requirePageUser, type SignedInUser } from "@/features/auth/session";
import { KindChip } from "@/features/sheet/components";
import { MarkingView } from "@/features/sheet/marking-view";
import { getSession, getSessionItems } from "@/features/sheet/queries";

import { AppShell } from "../../_components/app-shell";

// A blocking route (Cache Components): nothing can show before the session is
// known, so the page is rendered whole per request instead of streaming a
// shell first. Without this Next warns, in dev, about uncached data during
// prerendering on every request.
export const instant = false;

// The tab reads the screen's name under the root layout's template (phase 7 issue 04).
export const metadata: Metadata = { title: "批改" };

/**
 * The marking view (stage-1 slices 01/02; phase 4 issue 02 adds the kind
 * chip; phase 12 epic 2 issue 03 the link to the Sheet): tap the words the
 * child still got wrong, then 完成批改 applies RULE-3. Already-marked sessions
 * render read-only. The header links to the Sheet's preview, where 列印 is —
 * the Sheet that was made can be looked at and printed again. The screen is
 * wide: its tiles fill the row. A signed-out visitor is sent to /login first
 * (phase 5 issue 03, FR-13), and only the signed-in user's own Sheet is found
 * (phase 5 issue 04, FR-14).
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
    <AppShell
      title={
        <>
          批改 <KindChip kind={session.kind} />
        </>
      }
      user={user}
      wide
      actions={
        <Link
          href={`/print/${session.id}`}
          className="shrink-0 rounded-xl border border-[#4f46e5] bg-white px-4 py-2 text-sm font-bold text-[#4f46e5] hover:bg-[#eef2ff]"
        >
          預覽／重印練習紙
        </Link>
      }
    >
      <div className="space-y-6">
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
      </div>
    </AppShell>
  );
}

/** Another user's Sheet, or none: the line stays, inside the shell (phase 7). */
function NotFound({ user }: { user: SignedInUser }) {
  return (
    <AppShell title="批改" user={user}>
      <div>
        <p className="text-sm text-[#64748b]">找不到這份練習記錄</p>
        <Link href="/marking" className="mt-2 inline-block text-sm text-[#4f46e5]">
          返回批改
        </Link>
      </div>
    </AppShell>
  );
}
