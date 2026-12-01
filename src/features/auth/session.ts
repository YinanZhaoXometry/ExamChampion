import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "./index";
import { toRole, type UserRole } from "./role";

/**
 * The signed-in user as the app's screens need them. The name and the role
 * came with phase 7 (issue 01): the page shell's corner shows the name and
 * offers the back office to an admin.
 */
export type SignedInUser = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
};

/** The app's view of a user the auth library returns: the same four fields, the role narrowed. */
export function signedInUserOf(user: {
  id: string;
  email: string;
  name: string;
  role: string;
}): SignedInUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: toRole(user.role),
  };
}

/**
 * The signed-in user of the current request, or null (stage-2 PRD FR-13).
 * This read, not the proxy's glance at the cookie, is the boundary — a
 * forged or expired cookie is null here. 語文's pages and actions go through
 * this one function. (The 數學 code, as math-champion wrote it, calls
 * `auth.api.getSession` itself: the same read, not a second boundary.)
 */
export async function requireUser(): Promise<SignedInUser | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return null;
  }
  return signedInUserOf(session.user);
}

/**
 * For a page: the signed-in user, or a redirect to /login with the page
 * asked for as the place to come back to. Call it before anything else.
 */
export async function requirePageUser(
  callbackPath: string,
): Promise<SignedInUser> {
  const user = await requireUser();
  if (!user) {
    redirect(`/login?callbackURL=${encodeURIComponent(callbackPath)}`);
  }
  return user;
}

/**
 * What a server action answers when there is no session: it has read and
 * written nothing. The screen that called it goes to /login and comes back
 * (`goToSignIn` in the browser client). An action does not redirect by
 * itself: called from a screen rather than a form, the redirect reaches the
 * browser as an answer it cannot read.
 */
export type Refused = { ok: false; reason: "unauthorized" };

export const UNAUTHORIZED: Refused = { ok: false, reason: "unauthorized" };
