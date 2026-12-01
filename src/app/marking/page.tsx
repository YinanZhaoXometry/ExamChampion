import type { Metadata } from "next";
import Link from "next/link";

import { requirePageUser } from "@/features/auth/session";
import { gradeLabel } from "@/features/list/constants";
import { KindChip } from "@/features/sheet/components";
import { listSessions } from "@/features/sheet/queries";

import { AppHeader } from "../_components/app-header";

// A blocking route (Cache Components): nothing can show before the session is
// known, so the page is rendered whole per request instead of streaming a
// shell first. Without this Next warns, in dev, about uncached data during
// prerendering on every request.
export const instant = false;

// The tab reads the screen's name under the root layout's template (phase 7 issue 04).
export const metadata: Metadata = { title: "批改" };

/**
 * The sessions list (stage-1 slice 01; phase 4 issue 02 adds the kind chip):
 * every print session with date, kind, count, and status; each card links to
 * the marking view (UX spines IA). A signed-out visitor is sent to /login
 * first (phase 5 issue 03, FR-13).
 */
export default async function MarkingListPage() {
  const user = await requirePageUser("/marking");
  const sessions = await listSessions(user.id);

  return (
    <div className="min-h-screen bg-[#f6f7fb]">
      <AppHeader title="批改" user={user} />
      <main className="mx-auto max-w-4xl px-6 py-6">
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
              <Link
                key={session.id}
                href={`/marking/${session.id}`}
                className="block rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-sm hover:border-[#4f46e5]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#1e293b]">
                      {session.createdAt.toLocaleDateString("zh-HK")}
                    </span>
                    <KindChip kind={session.kind} />
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      session.status === "marked"
                        ? "bg-[#dcfce7] text-[#166534]"
                        : "bg-[#f1f5f9] text-[#475569]"
                    }`}
                  >
                    {session.status === "marked" ? "已批改" : "待批改"}
                  </span>
                </div>
                <p className="mt-1 flex items-center gap-2 text-xs text-[#64748b]">
                  <span className="rounded-full bg-[#dbeafe] px-2 py-0.5 font-bold text-[#1e40af]">
                    {(session.grades ?? "")
                      .split("・")
                      .filter(Boolean)
                      .map((code) => gradeLabel(code))
                      .join("・")}
                  </span>
                  共 {session.count} 個生字詞
                </p>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
