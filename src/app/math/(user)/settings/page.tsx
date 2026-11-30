import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { getUserSettings } from "@/features/settings";
import { SettingsForm } from "@/features/settings/components";
import { updateGuidance } from "@/features/transitions";
import { auth } from "@/features/auth";

// 會話讀取頁按本倉現行約定聲明為可阻塞（見 src/app/page.tsx 同款註記）。
export const instant = false;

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
    <main className="mx-auto min-h-screen w-full max-w-2xl px-6 py-10">
      <h1 className="mb-1 text-2xl font-extrabold text-[#1e293b]">設定</h1>
      <p className="mb-6 text-sm text-[#64748b]">
        年級與判定參數；消滅閾值變更時會在同一事務內重放作答軌跡，年級或閾值變更後自動更新首頁推薦。
      </p>
      <SettingsForm initial={settings} onUpdateGuidance={updateGuidance} />
    </main>
  );
}
