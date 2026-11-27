"use client";

import { createAuthClient } from "better-auth/react";

/**
 * The browser-side auth client (math-champion convention): sign-in, sign-up
 * and sign-out are called from the pages through it. Server code never
 * imports this file; it goes through the auth instance instead.
 */
export const authClient = createAuthClient();
