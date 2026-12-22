"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  BookOpen,
  CheckCircle,
  Home,
  Library,
  LogOut,
  Menu,
  NotebookPen,
  Printer,
  Search,
  Settings,
  Shield,
  Trophy,
  X,
} from "lucide-react";

import { authClient } from "@/features/auth/client";
import { cn } from "@/lib/utils";

import {
  ADMIN_NAV,
  currentNavItem,
  shellSubject,
  sidebarGroups,
  type NavItem,
  type ShellUser,
} from "./shell-model";

/**
 * The icon names `shell-model.ts` hands out, as components (phase 9 issue
 * 02): the model stays pure (no JSX, node-testable); the mapping lives
 * here, the only client side of the seam.
 */
const ICONS: Record<string, typeof Home> = {
  "book-open": BookOpen,
  search: Search,
  printer: Printer,
  "check-circle": CheckCircle,
  home: Home,
  library: Library,
  trophy: Trophy,
  "notebook-pen": NotebookPen,
  settings: Settings,
  shield: Shield,
};

function NavIcon({ name }: { name: string }) {
  const Icon = ICONS[name] ?? BookOpen;
  return <Icon className="h-4 w-4 flex-none" aria-hidden="true" />;
}

/**
 * One nav group (synapse's posture): a tiny uppercase label over the links;
 * the current item carries the glass-active face. Rendered by the sidebar
 * and the mobile drawer alike.
 */
export function NavGroup({
  label,
  items,
  current,
  onNavigate,
}: {
  label: string;
  items: readonly NavItem[];
  current: NavItem | null;
  onNavigate?: () => void;
}) {
  return (
    <div className="pt-2">
      <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-caption-soft">
        {label}
      </p>
      <div className="space-y-0.5">
        {items.map((item) => {
          const active = current?.href === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex min-w-0 items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-[var(--glass-4)] text-foreground shadow-soft"
                  : "text-muted-foreground hover:bg-[var(--glass-2)] hover:text-foreground",
              )}
            >
              <NavIcon name={item.icon} />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

/**
 * The user corner (synapse's UserMenuButton posture, phase 9 issue 02): an
 * avatar pill that opens the account menu — the name, the back office for
 * an admin, and the dedicated 登出 button the owner asked for.
 */
function UserCorner({ user }: { user: ShellUser }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const initial = (user.name || user.email || "?").trim().charAt(0).toUpperCase();

  async function signOut() {
    setOpen(false);
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left transition-colors hover:bg-[var(--glass-2)]"
      >
        <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-gradient-hero text-sm font-bold text-primary-foreground shadow-brand">
          {initial}
        </span>
        <span className="min-w-0 flex-1 truncate text-xs font-semibold text-foreground">
          {user.name || user.email}
        </span>
      </button>
      {open && (
        <>
          <button
            type="button"
            aria-label="關閉帳號選單"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setOpen(false)}
          />
          <div
            role="menu"
            className="glass-strong absolute bottom-full left-0 z-50 mb-2 w-full min-w-[200px] rounded-xl border border-border-soft p-1.5 shadow-raised"
          >
            <p className="truncate px-2.5 py-1.5 text-[11px] text-muted-foreground">
              {user.email}
            </p>
            {user.role === "admin" && (
              <Link
                href="/admin"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-[var(--glass-2)] hover:text-foreground"
              >
                <Shield className="h-4 w-4" aria-hidden="true" />
                題庫管理後台
              </Link>
            )}
            <button
              type="button"
              role="menuitem"
              onClick={signOut}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-semibold text-danger-ink transition-colors hover:bg-[var(--glass-2)]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              登出
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function BrandBlock() {
  return (
    <Link href="/list" className="flex items-center gap-2.5 px-2 py-1">
      <span className="flex h-8 w-8 flex-none items-center justify-center rounded-xl bg-gradient-hero text-sm font-bold text-primary-foreground shadow-brand">
        EC
      </span>
      <span className="min-w-0">
        <span className="block truncate font-display text-[15px] font-semibold leading-tight text-foreground">
          Exam Champion
        </span>
        <span className="block text-[10px] uppercase tracking-[0.14em] text-caption-soft">
          香港小學練習
        </span>
      </span>
    </Link>
  );
}

/**
 * The app shell (phase 9 issue 02, synapse's AppLayout posture, the parts
 * this app needs): a 264px glass sidebar on lg — the brand, both subjects'
 * nav groups side by side (語文, 數學 with 奧數, so the subject switch is a
 * click into the other group; 管理 for an admin), the account corner with
 * the dedicated 登出 — and a mobile top bar with a drawer under lg.
 * The screen's own title and actions sit above its content; every chrome
 * surface is print-hidden, so the paper still prints the Sheet alone.
 */
export function AppShell({
  title,
  user,
  wide = false,
  actions,
  children,
}: {
  /** The screen's name — its single h1 (a11y floor, phase 7). */
  title: ReactNode;
  user?: ShellUser;
  wide?: boolean;
  /** The screen's own actions, top right; `undefined` on screens without any. */
  actions?: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname() ?? "/";
  const search = useSearchParams().toString();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const subject = shellSubject(pathname);

  const groups = sidebarGroups();
  const current = subject === "none" ? null : currentNavItem(subject, pathname, search);

  const sidebarNav = (
    <nav aria-label="主導覽" className="flex-1 space-y-1 overflow-y-auto px-1.5 pb-2">
      {groups.map((group) => (
        <NavGroup
          key={group.label}
          label={group.label}
          items={group.items}
          current={current}
        />
      ))}
      {user?.role === "admin" && (
        <NavGroup label={ADMIN_NAV.label} items={ADMIN_NAV.items} current={current} />
      )}
    </nav>
  );

  return (
    <div className="flex h-dvh overflow-hidden print:block print:h-auto print:overflow-visible">
      {/* Desktop sidebar */}
      <aside className="glass-panel print-hidden hidden w-[264px] flex-none flex-col gap-2 border-r p-3 lg:flex">
        <BrandBlock />
        {sidebarNav}
        {user && (
          <div className="border-t border-border-soft pt-2">
            <UserCorner user={user} />
          </div>
        )}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col print:block">
        {/* Mobile top bar */}
        <header className="glass-mobile-bar print-hidden flex items-center justify-between gap-3 border-b px-4 py-3 lg:hidden">
          <button
            type="button"
            aria-label="打開導覽"
            onClick={() => setDrawerOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border-soft text-foreground"
          >
            <Menu className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
          <BrandBlock />
          {user ? (
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-hero text-sm font-bold text-primary-foreground shadow-brand">
              {(user.name || user.email || "?").trim().charAt(0).toUpperCase()}
            </span>
          ) : (
            <span className="w-9" />
          )}
        </header>

        {/* Mobile drawer */}
        {drawerOpen && (
          <div className="print-hidden fixed inset-0 z-50 lg:hidden">
            <button
              type="button"
              aria-label="關閉導覽"
              className="absolute inset-0 bg-[var(--scrim)]"
              onClick={() => setDrawerOpen(false)}
            />
            <div className="glass-strong absolute inset-y-0 left-0 flex w-[280px] flex-col gap-2 border-r p-3">
              <div className="flex items-center justify-between">
                <BrandBlock />
                <button
                  type="button"
                  aria-label="關閉導覽"
                  onClick={() => setDrawerOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-border-soft text-foreground"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <nav aria-label="主導覽" className="flex-1 space-y-1 overflow-y-auto px-1.5 pb-2">
                {groups.map((group) => (
                  <NavGroup
                    key={group.label}
                    label={group.label}
                    items={group.items}
                    current={current}
                    onNavigate={() => setDrawerOpen(false)}
                  />
                ))}
                {user?.role === "admin" && (
                  <NavGroup
                    label={ADMIN_NAV.label}
                    items={ADMIN_NAV.items}
                    current={current}
                    onNavigate={() => setDrawerOpen(false)}
                  />
                )}
              </nav>
              {user && (
                <div className="border-t border-border-soft pt-2">
                  <UserCorner user={user} />
                </div>
              )}
            </div>
          </div>
        )}

        {/* The screen: its title and actions over its content */}
        <main className="flex-1 overflow-y-auto print:overflow-visible">
          <div
            className={cn(
              "mx-auto w-full px-6 py-6 print:max-w-none print:p-0",
              wide ? "max-w-7xl" : "max-w-4xl",
            )}
          >
            <div className="print-hidden flex flex-wrap items-end justify-between gap-3 pb-4">
              <h1 className="page-title min-w-0 truncate">{title}</h1>
              {actions && (
                <div className="flex flex-wrap items-center gap-2">{actions}</div>
              )}
            </div>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
