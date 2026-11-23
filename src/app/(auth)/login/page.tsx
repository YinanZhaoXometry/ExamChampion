"use client";

import { useState } from "react";

import { authClient } from "@/lib/auth/client";

export default function LoginPage() {
  const [pending, setPending] = useState(false);

  async function signInWithGoogle() {
    setPending(true);
    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL:
          new URLSearchParams(window.location.search).get("callbackURL") ?? "/",
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f6f7fb] px-6">
      <div className="w-full max-w-sm rounded-2xl border border-[#e2e8f0] bg-white p-8 text-center shadow-sm">
        <div className="mb-2 text-4xl">🏆</div>
        <h1 className="text-xl font-extrabold text-[#1e293b]">
          Math Champion
        </h1>
        <p className="mt-1 text-sm text-[#64748b]">
          香港學生奧數智能學習系統
        </p>
        <button
          onClick={signInWithGoogle}
          disabled={pending}
          className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl bg-[#4f46e5] px-4 py-3 font-semibold text-white transition hover:bg-[#4338ca] disabled:opacity-60"
        >
          <span aria-hidden className="text-lg">G</span>
          {pending ? "正在跳轉…" : "使用 Google 帳號登入"}
        </button>
        <p className="mt-4 text-xs text-[#94a3b8]">
          僅支援 Google 快捷授權登入（唯一登入方式）
        </p>
      </div>
    </main>
  );
}
