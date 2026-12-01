"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  SUBJECTS,
  currentNavHref,
  shellSubject,
  type Subject,
} from "./shell-model";

/**
 * The subject switch and the subject nav (phase 7 issue 01; ux-app-shell
 * EXPERIENCE.md, Component Patterns): two client pieces that read the path
 * and ask the model which subject is on screen. Both are links, so Tab
 * reaches them, Enter follows and the browser's back returns.
 */

function useShell() {
  const pathname = usePathname();
  const subject = shellSubject(pathname);
  return { pathname, subject };
}

/** Two pills, 語文 then 數學; each goes to its subject's first screen. */
export function SubjectSwitch() {
  const { subject } = useShell();

  return (
    <nav aria-label="科目" className="flex items-center gap-1">
      {(Object.keys(SUBJECTS) as Subject[]).map((key) => {
        const current = subject === key;
        return (
          <Link
            key={key}
            href={SUBJECTS[key].home}
            aria-current={current ? "page" : undefined}
            className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${
              current
                ? "bg-[#4f46e5] text-white"
                : "border border-[#e2e8f0] bg-white text-[#475569] hover:text-[#334155]"
            }`}
          >
            {SUBJECTS[key].label}
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * The screens of the subject on screen, in working order; the current one in
 * the primary-soft chip. Nothing off both subjects (/admin). Under md it
 * scrolls sideways with its end faded.
 */
export function SubjectNav() {
  const { pathname, subject } = useShell();
  if (subject === "none") {
    return null;
  }
  const shell = SUBJECTS[subject];
  const current = currentNavHref(subject, pathname);

  return (
    <nav
      aria-label={shell.navLabel}
      className="flex items-center gap-1 overflow-x-auto [scrollbar-width:none] max-md:[mask-image:linear-gradient(90deg,#000_82%,transparent)] md:py-2 [&::-webkit-scrollbar]:hidden"
    >
      {shell.nav.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={current === item.href ? "page" : undefined}
          className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-sm ${
            current === item.href
              ? "bg-[#eef2ff] font-semibold text-[#4f46e5]"
              : "text-[#64748b] hover:text-[#1e293b]"
          }`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
