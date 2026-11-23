import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

/**
 * Next 16 proxy（原 middleware 命名，AD-4）。
 * 只做会话存在性检查（Edge、不查库）——这不是权限边界：
 * 真正的 role 校验在 /admin layout 与 admin Server Actions 内
 * 经 auth.api.getSession() 复查。
 */
const PROTECTED_PREFIXES = [
  "/book",
  "/bank",
  "/practice",
  "/print",
  "/admin",
  "/settings",
  "/home",
];

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const needsSession = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
  if (!needsSession) return NextResponse.next();

  const hasSession = !!getSessionCookie(request);
  if (!hasSession) {
    const login = new URL("/login", request.url);
    login.searchParams.set("callbackURL", pathname);
    return NextResponse.redirect(login);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico).*)"],
};
