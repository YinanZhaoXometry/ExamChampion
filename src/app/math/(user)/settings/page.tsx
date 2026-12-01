import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { getUserSettings } from "@/features/settings";
import { SettingsForm } from "@/features/settings/components";
import { updateGuidance } from "@/features/transitions";
import { AppHeader } from "@/app/_components/app-header";
import { auth } from "@/features/auth";

// 會話讀取頁按本倉現行約定聲明為可阻塞（見 src/app/page.tsx 同款註記）。
export const instant = false;

// The tab reads the screen's name under the root layout's template (phase 7 issue 04).
export const metadata: Metadata = { title: "設定" };

/**
 * 設定頁（FR-6 / FR-13 / FR-14）：
 * 年級選擇 + 消滅閾值 stepper + 紅綠燈窗口 stepper + 唯讀行。
 * 路由殼只做組裝：取 session 與設定後交給 SettingsForm，寫入走 transitions.updateGuidance。
 */
export default async function SettingsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const settings = await getUserSettings(session.user.id);

  return (
    <div className="min-h-screen bg-[#f6f7fb]">
      <AppHeader title="設定" user={session.user} />
      <main className="mx-auto max-w-4xl px-6 py-6">
        <p className="mb-6 text-sm text-[#64748b]">
          年級與判定參數；消滅閾值變更時會在同一事務內重放作答軌跡，年級或閾值變更後自動更新首頁推薦。
        </p>
        <SettingsForm initial={settings} onUpdateGuidance={updateGuidance} />
      </main>
    </div>
  );
}
