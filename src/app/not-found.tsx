import type { Metadata } from "next";

import { requireUser } from "@/features/auth/session";

import { AppHeader } from "./_components/app-header";
import { NotFoundCard } from "./_components/not-found-card";

/**
 * The root not-found page (phase 7 issue 06; ux-app-shell EXPERIENCE.md,
 * State Patterns, Not found): an address that does not exist, and the two
 * 數學 detail pages answering not-found for an id that is not the user's,
 * land here, in Traditional Chinese in place of the framework's English page
 * (RULE-2). Inside the page shell when there is a session — the bar and the
 * row are the way back — and a bare card when there is none.
 */
// A blocking route (Cache Components): the page reads the session to know
// whether to show the shell, so nothing can show before it is known.
export const instant = false;

// The tab names the page too (phase 7 issue 06).
export const metadata: Metadata = { title: "找不到這一頁" };

export default async function NotFoundPage() {
  const user = await requireUser();

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f6f7fb] px-6 py-10">
        <div className="w-full max-w-md">
          <NotFoundCard bare />
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f7fb]">
      <AppHeader title="找不到這一頁" user={user} />
      <main className="mx-auto max-w-4xl px-6 py-6">
        <div className="mx-auto max-w-md">
          <NotFoundCard bare={false} />
        </div>
      </main>
    </div>
  );
}
