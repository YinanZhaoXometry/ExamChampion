import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

/**
 * The proxy (Next 16's name for the middleware file; stage-2 PRD FR-13). It
 * looks only for the session cookie on the protected screens and sends a
 * cookie-less visit to /login with the page as the place to come back to.
 * It is a convenience, not the boundary: a forged or expired cookie passes
 * here and is stopped by the session read in the page or the action.
 *
 * A server action is not a visit. When its session is gone the action itself
 * answers `unauthorized` and the screen goes to /login; a redirect from here
 * would only hand the action a page it cannot read.
 *
 * The 數學 screens came in under /math with their own /admin (phase 6); the
 * pages read the session themselves, and /admin re-checks the role. 查字 is
 * 語文's fourth protected screen (phase 13).
 */
const PROTECTED_PREFIXES = [
  "/list",
  "/lookup",
  "/print",
  "/marking",
  "/math",
  "/admin",
];

export default function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const guarded = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  if (!guarded || request.headers.has("next-action") || getSessionCookie(request)) {
    return NextResponse.next();
  }
  const login = new URL("/login", request.url);
  login.searchParams.set("callbackURL", `${pathname}${search}`);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico).*)"],
};
