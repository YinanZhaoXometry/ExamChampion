"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { authClient } from "@/features/auth/client";
import { AUTH_MESSAGES } from "@/features/auth/forms";

/**
 * The user corner (phase 5 issue 03; ux-users User corner): who is signed in
 * and the way out. 登出 ends the session and goes to /login; nothing else
 * asks for confirmation.
 */
export function UserCorner({ email }: { email: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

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
    <span className="flex items-center gap-2">
      <span data-testid="signed-in-email" className="text-xs text-[#64748b]">
        {email}
      </span>
      {error && (
        <span className="text-xs font-semibold text-[#b91c1c]">{error}</span>
      )}
      <button
        type="button"
        onClick={signOut}
        disabled={pending}
        className="text-sm text-[#64748b] hover:text-[#1e293b] disabled:opacity-50"
      >
        登出
      </button>
    </span>
  );
}
