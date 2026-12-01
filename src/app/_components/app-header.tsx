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
 * One grid lays both breakpoints out of one DOM, so the actions exist once:
 * wide, `name actions switch corner` over the row; under md, a row with the
 * name and the corner, then the switch beside the scrolling row, then the
 * actions full-width on the page color (EXPERIENCE.md, Responsive & Platform).
 * The name-and-corner row is a flex row on a phone (an auto grid track would
 * squeeze the name to nothing beside an admin's extra link) and `contents`
 * from md, where its two children take their own grid areas.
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
            ? "[grid-template-areas:'top_top_top'_'switch_nav_nav'_'actions_actions_actions']"
            : "[grid-template-areas:'top_top_top'_'switch_nav_nav']",
          "md:grid-cols-[minmax(0,1fr)_auto_auto_auto]",
          "md:[grid-template-areas:'title_actions_switch_corner'_'nav_nav_nav_nav']",
        ].join(" ")}
      >
        <div className="flex min-w-0 items-center justify-between gap-3 [grid-area:top] md:contents">
          <h1 className="min-w-0 truncate py-3 pr-3 text-lg font-extrabold text-[#1e293b] md:[grid-area:title] md:py-4">
            {title}
          </h1>
          {user ? (
            <div className="min-w-0 py-3 md:[grid-area:corner] md:py-4 md:pl-2">
              <UserCorner user={user} />
            </div>
          ) : null}
        </div>
        <div className="[grid-area:switch] shrink-0 py-3 md:py-4 md:pl-2">
          <SubjectSwitch />
        </div>
        {/* A plain grid cell: the nav itself is SubjectNav's, and the cell
            vanishes with it off both subjects, hairline included. */}
        <div className="[grid-area:nav] min-w-0 [&:empty]:hidden md:border-t md:border-[#e2e8f0]">
          <SubjectNav />
        </div>
        {hasActions ? (
          <div className="-mx-6 [grid-area:actions] flex flex-wrap items-center gap-2 border-t border-[#e2e8f0] bg-[#f6f7fb] px-6 py-3 md:mx-0 md:border-t-0 md:bg-transparent md:px-0 md:py-4 md:pl-2">
            {children}
          </div>
        ) : null}
      </div>
    </header>
  );
}
