import { headers } from "next/headers";

import { auth } from "./index";

export type SignedInUser = { id: string; email: string };

/**
 * The signed-in user of the current request, or null (stage-2 PRD FR-13).
 * Every page and every server action calls this first: a page sends null to
 * /login, an action refuses. This read, not the proxy's glance at the
 * cookie, is the boundary — a forged or expired cookie is null here.
 */
export async function requireUser(): Promise<SignedInUser | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return null;
  }
  return { id: session.user.id, email: session.user.email };
}
