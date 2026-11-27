/**
 * The /login card's own logic (phase 5 issue 02; ux-users Auth card): pure,
 * so the page and its tests run the same code. It never imports the auth
 * instance; the browser may import this file.
 */

export type AuthMode = "signin" | "signup";

/**
 * The card's words, Traditional Chinese (RULE-2), defined once. A wrong pair
 * never says which half was wrong: an unknown email and a wrong password get
 * the same line, so nobody can probe for accounts.
 */
export const AUTH_MESSAGES = {
  emailMissing: "請輸入電郵",
  passwordMissing: "請輸入密碼",
  passwordTooShort: "密碼至少 8 個字元",
  wrongPair: "電郵或密碼不正確",
  emailTaken: "這個電郵已註冊，請直接登入",
  tooMany: "試太多次了，請稍後再試",
  failed: "儲存失敗，請再試一次",
} as const;

/** The library's minimum for a new password; the form checks it first. */
export const MIN_PASSWORD_LENGTH = 8;

/** Where sign-in lands when no page was asked for. */
export const HOME_PATH = "/list";

const EMAIL_LIKE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type AuthFormResult =
  | { ok: true }
  | { ok: false; field: "email" | "password"; message: string };

/**
 * What the form refuses before anything is sent. Signing in only asks that
 * both fields are there — the rule for a password may have changed since it
 * was chosen; signing up also asks for the minimum length.
 */
export function validateAuthForm(input: {
  mode: AuthMode;
  email: string;
  password: string;
}): AuthFormResult {
  const email = input.email.trim();
  if (!EMAIL_LIKE.test(email)) {
    return { ok: false, field: "email", message: AUTH_MESSAGES.emailMissing };
  }
  if (input.password.length === 0) {
    return { ok: false, field: "password", message: AUTH_MESSAGES.passwordMissing };
  }
  if (
    input.mode === "signup" &&
    input.password.length < MIN_PASSWORD_LENGTH
  ) {
    return { ok: false, field: "password", message: AUTH_MESSAGES.passwordTooShort };
  }
  return { ok: true };
}

/** What the auth library answers with when it refuses. */
export type AuthFailure = { status?: number; code?: string } | undefined | null;

export function describeAuthError(error: AuthFailure): string {
  if (!error) {
    return AUTH_MESSAGES.failed;
  }
  if (error.status === 429 || error.code === "TOO_MANY_REQUESTS") {
    return AUTH_MESSAGES.tooMany;
  }
  if (
    error.status === 401 ||
    error.code === "INVALID_EMAIL_OR_PASSWORD" ||
    error.code === "CREDENTIAL_ACCOUNT_NOT_FOUND"
  ) {
    return AUTH_MESSAGES.wrongPair;
  }
  if (error.code?.startsWith("USER_ALREADY_EXISTS")) {
    return AUTH_MESSAGES.emailTaken;
  }
  if (error.code === "PASSWORD_TOO_SHORT") {
    return AUTH_MESSAGES.passwordTooShort;
  }
  if (error.code === "INVALID_EMAIL") {
    return AUTH_MESSAGES.emailMissing;
  }
  return AUTH_MESSAGES.failed;
}

/**
 * Where a sign-in may land: the callback path when it is a path inside the
 * app, else the List. Anything that could leave the app is ignored — another
 * site, the protocol-relative `//host`, a backslash a browser reads the same
 * way — so the sign-in page is never an open redirect.
 */
export function safeCallbackPath(value: string | null | undefined): string {
  if (typeof value !== "string") {
    return HOME_PATH;
  }
  const path = value.trim();
  const inside =
    path.startsWith("/") &&
    !path.startsWith("//") &&
    !path.startsWith("/\\") &&
    !/[\r\n]/.test(path);
  return inside ? path : HOME_PATH;
}
