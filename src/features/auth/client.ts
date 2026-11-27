"use client";

import { createAuthClient } from "better-auth/react";

/**
 * The browser-side auth client (math-champion convention): sign-in, sign-up
 * and sign-out are called from the pages through it. Server code never
 * imports this file; it goes through the auth instance instead.
 */
export const authClient = createAuthClient();

/**
 * What a screen does when an action answers `unauthorized` (stage-2 PRD
 * FR-13): the session is gone. Go and sign in, coming back to the page in
 * hand. Callers return right after it.
 */
export function goToSignIn(): void {
  const login = new URL("/login", window.location.origin);
  login.searchParams.set(
    "callbackURL",
    window.location.pathname + window.location.search,
  );
  window.location.replace(login.pathname + login.search);
}
