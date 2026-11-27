import type { ReactNode } from "react";

import { UserCorner } from "./user-corner";

/**
 * The one header of the signed-in screens (phase 5 issue 03; ux-users User
 * corner, DESIGN.md page-shell): the screen's title, its actions, then who is
 * signed in and the way out. Each screen keeps its own title and actions.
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
          <UserCorner email={email} />
        </div>
      </div>
    </header>
  );
}
