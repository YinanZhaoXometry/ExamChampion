"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { authClient } from "@/features/auth/client";
import { cornerName } from "@/features/auth/display-name";
import { AUTH_MESSAGES } from "@/features/auth/forms";

import type { ShellUser } from "./shell-model";

/**
 * The user corner (phase 5 issue 03; ux-users User corner; phase 7 issue 01
 * gives it the name and the admin link): who is signed in and the way out.
 * The name is Google's, else the email address (cornerName). For an admin
 * one quiet link more, 題庫管理後台, which no nav row lists. 登出 ends the
 * session and goes to /login; nothing else asks for confirmation.
 */
export function UserCorner({ user }: { user: ShellUser }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const name = cornerName(user);

  function signOut() {
    setError(null);
    startTransition(async () => {
      try {
        const result = await authClient.signOut();
        if (result.error) {
          setError(AUTH_MESSAGES.failed);
          return;
        }
        router.push("/login");
        router.refresh();
      } catch {
        setError(AUTH_MESSAGES.failed);
      }
    });
  }

  return (
    <span className="flex min-w-0 items-center gap-2">
      <span
        data-testid="signed-in-name"
        title={name}
        className="min-w-0 max-w-48 shrink truncate text-xs text-[#64748b] md:max-w-xs"
      >
        {name}
      </span>
      {user.role === "admin" ? (
        <Link
          href="/admin"
          className="shrink-0 whitespace-nowrap text-sm text-[#64748b] hover:text-[#1e293b]"
        >
          題庫管理後台
        </Link>
      ) : null}
      {error && (
        <span role="status" className="text-xs font-semibold text-[#b91c1c]">
          {error}
        </span>
      )}
      <button
        type="button"
        onClick={signOut}
        disabled={pending}
        className="shrink-0 whitespace-nowrap text-sm text-[#64748b] hover:text-[#1e293b] disabled:opacity-50"
      >
        登出
      </button>
    </span>
  );
}
