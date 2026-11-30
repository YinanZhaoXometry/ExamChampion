import type { ReactNode } from "react";
import Link from "next/link";

import { UserCorner } from "./user-corner";

/**
 * The one header of the signed-in screens (phase 5 issue 03; ux-users User
 * corner, DESIGN.md page-shell): the screen's title, its actions, then who is
 * signed in and the way out. Each screen keeps its own title and actions.
 *
 * 數學 is the way into the other subject of the merged app (phase 6; coach's
 * placement, pending the owner's UX read).
 */
export function AppHeader({
  title,
  email,
  children,
}: {
  title: ReactNode;
  email: string;
  children?: ReactNode;
}) {
  return (
    <header className="border-b border-[#e2e8f0] bg-white">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
        <h1 className="flex items-center gap-3 text-lg font-extrabold text-[#1e293b]">
          {title}
        </h1>
        <div className="flex items-center gap-2">
          {children}
          <Link
            href="/math"
            className="text-sm font-semibold text-[#4f46e5] hover:underline"
          >
            數學
          </Link>
          <UserCorner email={email} />
        </div>
      </div>
    </header>
  );
}
