"use client";

import Link from "next/link";
import { startTransition } from "react";

/**
 * The root error page (phase 7 issue 06; ux-app-shell EXPERIENCE.md,
 * Component Patterns, Error card): a render that fails answers in
 * Traditional Chinese in place of the framework's English page (RULE-2). An
 * error boundary is a client component and reads no session, so the card
 * stands bare: the sentence, 重新載入 (the boundary's own retry), and a quiet
 * way back.
 */
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f6f7fb] px-6 py-10">
      <div className="w-full max-w-md rounded-2xl border border-[#e2e8f0] bg-white p-8 text-center shadow-sm">
        <h1 className="text-lg font-extrabold text-[#1e293b]">版面出了問題，請重新載入。</h1>
        <button
          type="button"
          onClick={() => startTransition(() => reset())}
          className="mt-4 inline-block rounded-xl bg-[#4f46e5] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#4338ca]"
        >
          重新載入
        </button>
        <Link
          href="/list"
          className="mt-3 block text-sm text-[#64748b] hover:text-[#1e293b]"
        >
          返回字庫
        </Link>
      </div>
    </main>
  );
}
