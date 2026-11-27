import Link from "next/link";

import { requirePageUser } from "@/features/auth/session";
import { listNotKnownShengzi } from "@/features/list/queries";
import { PrintPicker } from "@/features/sheet/picker";

import { AppHeader } from "../_components/app-header";

// A blocking route (Cache Components): nothing can show before the session is
// known, so the page is rendered whole per request instead of streaming a
// shell first. Without this Next warns, in dev, about uncached data during
// prerendering on every request.
export const instant = false;

/**
 * The print picker (stage-1 slice 02; phase 4 issue 02 adds 練習種類): the
 * signed-in user's 未會 生字詞, grouped by 年級. Selection is client-side
 * until 生成練習紙 persists the session (UX spines IA). A signed-out
 * visitor is sent to /login first (phase 5 issue 03, FR-13).
 */
export default async function PrintPickerPage() {
  const user = await requirePageUser("/print");
  const rows = await listNotKnownShengzi(user.id);

  return (
    <div className="min-h-screen bg-[#f6f7fb]">
      <AppHeader title="列印練習紙" email={user.email}>
        <Link href="/list" className="text-sm text-[#64748b] hover:text-[#1e293b]">
          返回字庫
        </Link>
      </AppHeader>
      <main className="mx-auto max-w-4xl px-6 py-6">
        <PrintPicker rows={rows} />
      </main>
    </div>
  );
}
