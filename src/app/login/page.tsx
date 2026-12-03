import type { Metadata } from "next";
import Link from "next/link";

import { GOOGLE_SIGN_IN } from "@/features/auth";
import { LoginCard } from "@/features/auth/login-card";
import { safeCallbackPath, type AuthMode } from "@/features/auth/forms";

export const metadata: Metadata = { title: "登入" };

// A blocking route (Cache Components): the mode and the page to come back to
// are read from the URL, so nothing can show before they are known. Without
// this the production build stopped on /login (bug-login-blocking-route).
export const instant = false;

/**
 * `/login` (phase 5 issue 02; FR-12; phase 9 issue 03, the AuthShell skin):
 * the one screen without a session, on the app's cream canvas — the card
 * names the product before anything is typed. Its mode — 登入 or 註冊 —
 * lives in the URL, and so does the page to come back to; the path is made
 * safe here, before the card ever sees it. The card offers Google only when
 * the deployment is set up for it (phase 6).
 */
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const read = (key: string): string | undefined =>
    typeof params[key] === "string" ? (params[key] as string) : undefined;
  const mode: AuthMode = read("mode") === "signup" ? "signup" : "signin";

  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-10">
      <div className="w-full max-w-sm">
        <LoginCard
          mode={mode}
          callbackURL={safeCallbackPath(read("callbackURL"))}
          google={GOOGLE_SIGN_IN}
        />
        <p className="mt-4 text-center text-xs text-muted-foreground">
          <Link href="/" className="transition-colors hover:text-foreground">
            ← 認識 Exam Champion
          </Link>
        </p>
      </div>
    </main>
  );
}
