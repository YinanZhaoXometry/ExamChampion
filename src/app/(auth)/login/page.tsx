"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { authClient } from "@/lib/auth/client";

type Mode = "signin" | "signup";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signin");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // 預填演示帳號（owner 要求的 preview/demo 入口；正式家用可自行註冊）。
  const [email, setEmail] = useState("demo@mathchampion.app");
  const [password, setPassword] = useState("demo1234");
  const [name, setName] = useState("");

  async function submit() {
    setError(null);
    setPending(true);
    try {
      if (mode === "signin") {
        const r = await authClient.signIn.email({ email, password });
        if (r.error) {
          setError(
            r.error.status === 401
              ? "帳號或密碼不正確"
              : (r.error.message ?? "登入失敗，請稍後再試"),
          );
          return;
        }
      } else {
        const r = await authClient.signUp.email({
          email,
          password,
          name: name.trim() || email.split("@")[0],
        });
        if (r.error) {
          setError(r.error.message ?? "註冊失敗，請稍後再試");
          return;
        }
      }
      // 成功：Better Auth nextCookies 外掛已寫入會話 cookie；進工作區。
      router.push(
        new URLSearchParams(window.location.search).get("callbackURL") ?? "/home",
      );
    } finally {
      setPending(false);
    }
  }

  async function signInWithGoogle() {
    setError(null);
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
      <div className="w-full max-w-sm rounded-2xl border border-[#e2e8f0] bg-white p-8 shadow-sm">
        <div className="mb-2 text-center text-4xl">🏆</div>
        <h1 className="text-center text-xl font-extrabold text-[#1e293b]">
          Math Champion
        </h1>
        <p className="mt-1 text-center text-sm text-[#64748b]">
          香港學生奧數智能學習系統
        </p>

        <button
          onClick={signInWithGoogle}
          disabled={pending}
          className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl bg-[#4f46e5] px-4 py-3 font-semibold text-white transition hover:bg-[#4338ca] disabled:opacity-60"
        >
          <span aria-hidden className="text-lg">G</span>
          使用 Google 帳號登入
        </button>

        <div className="my-5 flex items-center gap-3 text-xs text-[#94a3b8]">
          <span className="h-px flex-1 bg-[#e2e8f0]" />
          或使用郵箱密碼
          <span className="h-px flex-1 bg-[#e2e8f0]" />
        </div>

        <div className="space-y-3">
          {mode === "signup" && (
            <input
              type="text"
              placeholder="暱稱（可留空）"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[#e2e8f0] px-3 py-2.5 text-sm outline-none focus:border-[#4f46e5]"
            />
          )}
          <input
            type="email"
            placeholder="郵箱"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            className="w-full rounded-xl border border-[#e2e8f0] px-3 py-2.5 text-sm outline-none focus:border-[#4f46e5]"
          />
          <input
            type="password"
            placeholder="密碼（至少 8 位）"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            className="w-full rounded-xl border border-[#e2e8f0] px-3 py-2.5 text-sm outline-none focus:border-[#4f46e5]"
          />
          {error && (
            <p className="rounded-lg bg-[#fef2f2] px-3 py-2 text-xs text-[#b91c1c]">
              {error}
            </p>
          )}
          <button
            onClick={submit}
            disabled={pending || !email || password.length < 8}
            className="w-full rounded-xl bg-[#1e293b] px-4 py-3 font-semibold text-white transition hover:bg-[#0f172a] disabled:opacity-50"
          >
            {pending ? "處理中…" : mode === "signin" ? "登入" : "註冊並登入"}
          </button>
          <p className="text-center text-xs text-[#64748b]">
            {mode === "signin" ? "還沒有帳號？" : "已有帳號？"}
            <button
              className="font-semibold text-[#4f46e5] hover:underline"
              onClick={() => {
                setMode(mode === "signin" ? "signup" : "signin");
                setError(null);
              }}
            >
              {mode === "signin" ? "註冊一個" : "去登入"}
            </button>
          </p>
        </div>

        <div className="mt-6 rounded-xl border border-dashed border-[#c7d2fe] bg-[#eef2ff] px-4 py-3 text-xs text-[#3730a3]">
          <b>演示帳號</b>：demo@mathchampion.app ／ demo1234（已預置題庫與學習本；
          需先執行 <code>pnpm run seed:demo</code>，見 docs/deployment.md）
        </div>
      </div>
    </main>
  );
}
