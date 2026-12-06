import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { getUserSettings } from "@/features/settings";
import { SettingsForm } from "@/features/settings/components";
import { updateSheetPickCount } from "@/features/sheet/actions";
import { updateGuidance } from "@/features/transitions";
import { AppShell } from "@/app/_components/app-shell";
import { auth } from "@/features/auth";
import { signedInUserOf } from "@/features/auth/session";

// 會話讀取頁按本倉現行約定聲明為可阻塞（見 src/app/page.tsx 同款註記）。
export const instant = false;

// 分頁標題：本頁的名字套上根佈局的模板（phase 7 issue 04）。
export const metadata: Metadata = { title: "設定" };

/**
 * 設定頁（FR-6 / FR-13 / FR-14；phase 12 issue 03）：
 * 年級選擇 + 消滅閾值 stepper + 紅綠燈窗口 stepper + 語文的一鍵選字數量 stepper
 * + 唯讀行。這是全 app 唯一的設定頁（phase 10 起年級也在這裡）。
 * 路由殼只做組裝：取 session 與設定後交給 SettingsForm；年級與數學設定寫入走
 * transitions.updateGuidance，一鍵選字數量走 sheet 的 updateSheetPickCount。
 */
export default async function SettingsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const settings = await getUserSettings(session.user.id);

  return (
    <AppShell title="設定" user={signedInUserOf(session.user)}>
      <div className="mx-auto max-w-4xl px-6 py-6">
        <p className="mb-6 text-sm text-[#64748b]">
          年級、消滅閾值、紅綠燈窗口與語文的一鍵選字數量；年級與數學的設定改動後，首頁推薦會自動更新。
        </p>
        <SettingsForm
          initial={settings}
          onUpdateGuidance={updateGuidance}
          onUpdateSheetPickCount={updateSheetPickCount}
        />
      </div>
    </AppShell>
  );
}
