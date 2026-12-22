import type { Metadata } from "next";

import { requirePageUser } from "@/features/auth/session";
import { LookupPanel } from "@/features/lookup/components";
import { getUserSettings } from "@/features/settings";

import { AppShell } from "../_components/app-shell";

// A blocking route (Cache Components): nothing can show before the session is
// known, so the page is rendered whole per request instead of streaming a
// shell first.
export const instant = false;

// The tab reads the screen's name under the root layout's template (phase 7 issue 04).
export const metadata: Metadata = { title: "查字" };

/**
 * 查字 (phase 13; the owner, 2026-12-22: 「专门用于这个语文文字查询的前端」):
 * type one or more characters, and each comes back as a model character in a
 * 田字格, large and bold, in the order typed — to show the child how it is
 * written. With 自動加入字庫 on, each new character is filed into the List
 * here and then. A signed-out visitor is sent to /login first (FR-13). The
 * route shell only assembles: the session and the setting go to the panel.
 */
export default async function LookupPage() {
  const user = await requirePageUser("/lookup");
  const settings = await getUserSettings(user.id);

  return (
    <AppShell title="查字" user={user}>
      <LookupPanel autoAdd={settings.lookupAutoAdd} />
    </AppShell>
  );
}
