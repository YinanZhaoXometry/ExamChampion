import type { Metadata } from "next";
import Link from "next/link";

import { requirePageUser } from "@/features/auth/session";
import { listSessions } from "@/features/sheet/queries";
import { SessionCard } from "@/features/sheet/session-card";

import { AppShell } from "../_components/app-shell";

// A blocking route (Cache Components): nothing can show before the session is
// known, so the page is rendered whole per request instead of streaming a
// shell first. Without this Next warns, in dev, about uncached data during
// prerendering on every request.
export const instant = false;

// The tab reads the screen's name under the root layout's template (phase 7 issue 04).
export const metadata: Metadata = { title: "批改" };

/**
 * The sessions list (stage-1 slice 01; phase 4 issue 02 adds the kind chip;
 * phase 12 epic 2 issues 02–03 make each card a `SessionCard`): every Sheet
 * with its date and time, kind, words, count and status; each card links to
 * the marking view, to the Sheet's preview, and offers 刪除 (UX spines IA). A
 * signed-out visitor is sent to /login first (phase 5 issue 03, FR-13).
 */
export default async function MarkingListPage() {
  const user = await requirePageUser("/marking");
  const sessions = await listSessions(user.id);

  return (
    <AppShell title="批改" user={user}>
      <div className="mx-auto max-w-4xl px-6 py-6">
        {sessions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#cbd5e1] bg-white/60 p-6 text-center">
            <p className="text-sm font-bold text-[#1e293b]">還沒有練習記錄</p>
            <Link href="/print" className="mt-2 inline-block text-sm text-[#4f46e5]">
              去挑一批生字詞列印
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map((session) => (
              <SessionCard
                key={session.id}
                session={{
                  id: session.id,
                  kind: session.kind,
                  status: session.status,
                  createdAtLabel: `${session.createdAt.toLocaleDateString("zh-HK")} ${session.createdAt.toLocaleTimeString("zh-HK", { hour: "2-digit", minute: "2-digit", hour12: false })}`,
                  count: session.count,
                  grades: session.grades ?? "",
                  texts: session.texts ?? "",
                }}
              />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
