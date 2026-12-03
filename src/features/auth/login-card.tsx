"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import { authClient } from "./client";
import {
  AUTH_MESSAGES,
  HOME_PATH,
  describeAuthError,
  validateAuthForm,
  type AuthMode,
} from "./forms";

const TITLE: Record<AuthMode, string> = { signin: "歡迎回來", signup: "建立帳號" };
const SUBMIT: Record<AuthMode, string> = { signin: "登入", signup: "註冊並登入" };
const PENDING: Record<AuthMode, string> = { signin: "登入中…", signup: "註冊中…" };
const SWITCH_TO: Record<AuthMode, string> = {
  signin: "沒有帳號？註冊",
  signup: "已有帳號？登入",
};

type Field = "email" | "password";
type Shown = { field: Field | null; message: string };

const INPUT_CLASS =
  "w-full rounded-xl border border-border bg-[var(--glass-4)] px-3.5 py-2.5 text-sm font-medium text-foreground placeholder:text-caption focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/**
 * The /login card (phase 5 issue 02; ux-users Auth card; phase 9 issue 03,
 * the AuthShell skin): one form that is 登入 or 註冊, under the product's
 * name — the page says whose it is before anything is typed. Nothing is
 * sent until the form's own checks pass; the
 * library's refusals are put into plain words; success lands on the page
 * asked for. The mode is kept in the URL without a navigation, so a refresh
 * keeps it and the typed email survives the switch.
 *
 * Above the form, when the deployment has its two keys (phase 6; the owner,
 * 2026-11-30), a Google button: the same sign-in and the same place to come
 * back to, through Google instead of the password.
 */
export function LoginCard({
  mode: initialMode,
  callbackURL,
  google,
}: {
  mode: AuthMode;
  /** Already made safe by the page: a path inside the app. */
  callbackURL: string;
  /** Whether this deployment offers Google sign-in. */
  google: boolean;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [shown, setShown] = useState<Shown | null>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  function switchMode() {
    const next: AuthMode = mode === "signin" ? "signup" : "signin";
    setMode(next);
    setShown(null);
    const url = new URL("/login", window.location.origin);
    url.searchParams.set("mode", next);
    if (callbackURL !== HOME_PATH) {
      url.searchParams.set("callbackURL", callbackURL);
    }
    window.history.replaceState(null, "", url.pathname + url.search);
  }

  async function submit() {
    const checked = validateAuthForm({ mode, email, password });
    if (!checked.ok) {
      setShown(checked);
      (checked.field === "email" ? emailRef : passwordRef).current?.focus();
      return;
    }
    setShown(null);
    setPending(true);
    try {
      const address = email.trim();
      const result =
        mode === "signin"
          ? await authClient.signIn.email({ email: address, password })
          : await authClient.signUp.email({
              email: address,
              password,
              // The app asks for no name: the library's is the email, set
              // again on the server, so nothing else is ever stored.
              name: address,
            });
      if (result.error) {
        setShown({ field: null, message: describeAuthError(result.error) });
        if (result.error.status === 401) {
          // Wrong pair: the email stays, the password does not.
          setPassword("");
          passwordRef.current?.focus();
        }
        return;
      }
      // The library's cookie is set; let the server components see it, then go.
      router.refresh();
      router.push(callbackURL);
    } catch {
      setShown({ field: null, message: AUTH_MESSAGES.failed });
    } finally {
      setPending(false);
    }
  }

  /**
   * Google sign-in. The browser leaves for Google and comes back to the page
   * asked for with the session set, so nothing follows the call unless it was
   * refused.
   */
  async function signInWithGoogle() {
    setShown(null);
    setPending(true);
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL,
      });
      if (result?.error) {
        setShown({ field: null, message: describeAuthError(result.error) });
      }
    } catch {
      setShown({ field: null, message: AUTH_MESSAGES.failed });
    } finally {
      setPending(false);
    }
  }

  const fieldError = (field: Field) =>
    shown?.field === field ? shown.message : undefined;
  const formError = shown?.field === null ? shown.message : null;

  return (
    <div className="glass-panel w-full max-w-sm rounded-2xl p-7 shadow-raised">
      <div className="mb-4 flex items-center justify-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-hero text-sm font-bold text-primary-foreground shadow-brand">
          EC
        </span>
        <span className="font-display text-lg font-semibold tracking-[-0.01em] text-foreground">
          Exam Champion
        </span>
      </div>
      <p className="eyebrow text-center">香港小學 · 自助練習</p>
      <h1 className="mt-1 text-center font-display text-[26px] font-semibold leading-[1.2] tracking-[-0.02em] text-foreground">
        {TITLE[mode]}
      </h1>
      {google && (
        <>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            disabled={pending}
            className="mt-6 w-full rounded-xl border border-border bg-[var(--glass-5)] px-4 py-2.5 text-sm font-bold text-foreground transition-colors hover:bg-[var(--glass-3)] disabled:opacity-50"
          >
            使用 Google 登入
          </button>
          <p className="my-4 flex items-center gap-3 text-xs text-caption">
            <span className="h-px flex-1 bg-border-soft" />
            或使用電郵密碼
            <span className="h-px flex-1 bg-border-soft" />
          </p>
        </>
      )}
      <form
        className={google ? "space-y-4" : "mt-6 space-y-4"}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-muted-foreground">電郵</span>
          <input
            ref={emailRef}
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setShown(null);
            }}
            aria-invalid={fieldError("email") !== undefined}
            aria-describedby={fieldError("email") ? "login-email-error" : undefined}
            className={INPUT_CLASS}
          />
          {fieldError("email") && (
            <span id="login-email-error" className="mt-1 block text-[11px] text-danger-ink">
              {fieldError("email")}
            </span>
          )}
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-muted-foreground">密碼</span>
          <input
            ref={passwordRef}
            type="password"
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setShown(null);
            }}
            aria-invalid={fieldError("password") !== undefined}
            aria-describedby={
              [mode === "signup" ? "login-password-hint" : "", fieldError("password") ? "login-password-error" : ""]
                .filter(Boolean)
                .join(" ") || undefined
            }
            className={INPUT_CLASS}
          />
          {mode === "signup" && (
            <span id="login-password-hint" className="mt-1 block text-xs text-caption">
              {AUTH_MESSAGES.passwordTooShort}
            </span>
          )}
          {fieldError("password") && (
            <span id="login-password-error" className="mt-1 block text-[11px] text-danger-ink">
              {fieldError("password")}
            </span>
          )}
        </label>
        <p aria-live="polite" className="min-h-5 text-xs font-semibold text-danger-ink">
          {formError}
        </p>
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-xl bg-gradient-hero px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-brand transition-all hover:shadow-brand-hover hover:brightness-[1.03] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? PENDING[mode] : SUBMIT[mode]}
        </button>
        <p className="text-center text-xs text-muted-foreground">
          <button
            type="button"
            onClick={switchMode}
            className="font-semibold text-accent-ink hover:underline"
          >
            {SWITCH_TO[mode]}
          </button>
        </p>
      </form>
    </div>
  );
}
