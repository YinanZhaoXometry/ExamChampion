import { describe, expect, it } from "vitest";

import {
  AUTH_MESSAGES,
  describeAuthError,
  safeCallbackPath,
  validateAuthForm,
} from "./forms";

// Seam: the /login card's own logic (phase 5 issue 02, spec Testing Decisions).
// Three pure functions: what the form refuses before sending, how the
// library's refusals are put into words, and where a sign-in may land.

describe("validateAuthForm", () => {
  const email = "family@example.com";
  const password = "a-long-enough-password";

  it("passes a filled form in either mode", () => {
    expect(validateAuthForm({ mode: "signin", email, password })).toEqual({ ok: true });
    expect(validateAuthForm({ mode: "signup", email, password })).toEqual({ ok: true });
  });

  it("refuses an empty email first, then an empty password", () => {
    expect(validateAuthForm({ mode: "signin", email: "  ", password })).toEqual({
      ok: false,
      field: "email",
      message: AUTH_MESSAGES.emailMissing,
    });
    expect(validateAuthForm({ mode: "signin", email, password: "" })).toEqual({
      ok: false,
      field: "password",
      message: AUTH_MESSAGES.passwordMissing,
    });
    expect(validateAuthForm({ mode: "signin", email: "", password: "" })).toEqual({
      ok: false,
      field: "email",
      message: AUTH_MESSAGES.emailMissing,
    });
  });

  it("refuses an email that is not an address", () => {
    for (const bad of ["family", "family@", "@example.com", "family@example"]) {
      expect(validateAuthForm({ mode: "signup", email: bad, password })).toEqual({
        ok: false,
        field: "email",
        message: AUTH_MESSAGES.emailMissing,
      });
    }
  });

  it("on sign-up only, refuses a password under eight characters", () => {
    const short = "seven-c";
    expect(validateAuthForm({ mode: "signup", email, password: short })).toEqual({
      ok: false,
      field: "password",
      message: AUTH_MESSAGES.passwordTooShort,
    });
    expect(validateAuthForm({ mode: "signup", email, password: "eight-cs" })).toEqual({
      ok: true,
    });
    // Signing in checks only that the password is there: the rule may have changed.
    expect(validateAuthForm({ mode: "signin", email, password: short })).toEqual({
      ok: true,
    });
  });
});

describe("describeAuthError", () => {
  it("says neither which was wrong for a wrong pair or an unknown email", () => {
    expect(describeAuthError({ status: 401, code: "INVALID_EMAIL_OR_PASSWORD" })).toBe(
      AUTH_MESSAGES.wrongPair,
    );
    expect(describeAuthError({ status: 401, code: "CREDENTIAL_ACCOUNT_NOT_FOUND" })).toBe(
      AUTH_MESSAGES.wrongPair,
    );
  });

  it("sends a taken email to sign-in", () => {
    expect(
      describeAuthError({ status: 422, code: "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL" }),
    ).toBe(AUTH_MESSAGES.emailTaken);
  });

  it("names the field for what the form would have caught", () => {
    expect(describeAuthError({ status: 400, code: "PASSWORD_TOO_SHORT" })).toBe(
      AUTH_MESSAGES.passwordTooShort,
    );
    expect(describeAuthError({ status: 400, code: "INVALID_EMAIL" })).toBe(
      AUTH_MESSAGES.emailMissing,
    );
  });

  it("asks to wait when the library's rate limit answers", () => {
    expect(describeAuthError({ status: 429, code: "TOO_MANY_REQUESTS" })).toBe(
      AUTH_MESSAGES.tooMany,
    );
  });

  it("falls back to a plain failure for anything else, including nothing", () => {
    expect(describeAuthError({ status: 500, code: "INTERNAL_SERVER_ERROR" })).toBe(
      AUTH_MESSAGES.failed,
    );
    expect(describeAuthError(undefined)).toBe(AUTH_MESSAGES.failed);
  });
});

describe("safeCallbackPath", () => {
  it("keeps a path inside the app", () => {
    expect(safeCallbackPath("/print")).toBe("/print");
    expect(safeCallbackPath("/marking/abc?x=1")).toBe("/marking/abc?x=1");
  });

  it("gives /list for nothing", () => {
    expect(safeCallbackPath(null)).toBe("/list");
    expect(safeCallbackPath(undefined)).toBe("/list");
    expect(safeCallbackPath("")).toBe("/list");
    expect(safeCallbackPath("   ")).toBe("/list");
  });

  it("gives /list for anything that could leave the app", () => {
    // Another site, protocol-relative, a backslash the browser reads as "//",
    // a bare word, and JavaScript.
    expect(safeCallbackPath("https://example.com/")).toBe("/list");
    expect(safeCallbackPath("//example.com/x")).toBe("/list");
    expect(safeCallbackPath("/\\example.com")).toBe("/list");
    expect(safeCallbackPath("example.com")).toBe("/list");
    expect(safeCallbackPath("javascript:alert(1)")).toBe("/list");
  });
});
