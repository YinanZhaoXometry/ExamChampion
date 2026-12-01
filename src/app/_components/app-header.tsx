import type { ReactNode } from "react";

import type { ShellUser } from "./shell-model";
import { SubjectNav, SubjectSwitch } from "./subject-nav";
import { UserCorner } from "./user-corner";

/**
 * The page shell (phase 7 issue 01; ux-app-shell DESIGN.md, Components): the
 * bar every signed-in screen wears — the screen's name, the screen's own
 * actions, the subject switch and the user corner — over the subject nav.
 * A screen renders it and never hand-rolls a header. With no user (the /list
 * skeleton) the corner is left out.
 *
 * The DOM order is the reading order of the accessibility floor: the name,
 * the actions, the switch, the corner, the row. One grid places those five
 * where each breakpoint wants them, so the actions exist once: wide, `name
 * actions switch corner` over the row; under md, the name and the corner,
 * then the switch beside the scrolling row, then the actions full-width on
 * the page color (EXPERIENCE.md, Responsive & Platform). The corner cell is
 * as wide as its content, capped on a phone: a grid track otherwise keeps
 * only a shrinkable name's minimum, and an admin's name vanished.
 */
export function AppHeader({
  title,
  user,
  wide = false,
  children,
}: {
  /** The screen's name: the page's one h1. */
  title: ReactNode;
  user?: ShellUser;
  /** The two multi-column screens, 學習本 and 題庫管理後台, are 1280px wide. */
  wide?: boolean;
  /** Only what acts on this screen; a link to another screen is a nav item. */
  children?: ReactNode;
}) {
  const hasActions = children !== undefined && children !== null;

  return (
    <header className="border-b border-[#e2e8f0] bg-white">
      <div
        className={[
          "grid items-center px-6",
          wide ? "mx-auto max-w-7xl" : "mx-auto max-w-4xl",
          "grid-cols-[auto_minmax(0,1fr)_auto]",
          hasActions
            ? "[grid-template-areas:'title_title_corner'_'switch_nav_nav'_'actions_actions_actions']"
            : "[grid-template-areas:'title_title_corner'_'switch_nav_nav']",
          "md:grid-cols-[minmax(0,1fr)_auto_auto_auto]",
          "md:[grid-template-areas:'title_actions_switch_corner'_'nav_nav_nav_nav']",
        ].join(" ")}
      >
        <h1 className="min-w-0 truncate py-3 pr-3 text-lg font-extrabold text-[#1e293b] [grid-area:title] md:py-4">
          {title}
        </h1>
        {hasActions ? (
          <div className="-mx-6 flex flex-wrap items-center gap-2 border-t border-[#e2e8f0] bg-[#f6f7fb] px-6 py-3 [grid-area:actions] md:mx-0 md:border-t-0 md:bg-transparent md:px-0 md:py-4 md:pl-2">
            {children}
          </div>
        ) : null}
        <div className="shrink-0 py-3 [grid-area:switch] md:py-4 md:pl-2">
          <SubjectSwitch />
        </div>
        {user ? (
          <div className="w-max max-w-52 justify-self-end py-3 [grid-area:corner] md:max-w-none md:py-4 md:pl-2">
            <UserCorner user={user} />
          </div>
        ) : null}
        {/* A plain grid cell: the nav itself is SubjectNav's, and the cell
            vanishes with it off both subjects, hairline included. */}
        <div className="min-w-0 [grid-area:nav] [&:empty]:hidden md:border-t md:border-[#e2e8f0]">
          <SubjectNav />
        </div>
      </div>
    </header>
  );
}
