import type { Metadata } from "next";
import { requirePageUser } from "@/features/auth/session";
import { vocabGradeFor } from "@/features/list/my-grade";
import { listDueForReviewShengzi, listNotKnownShengzi } from "@/features/list/queries";
import { getUserSettings } from "@/features/settings";
import { PrintPicker } from "@/features/sheet/picker";

import { AppShell } from "../_components/app-shell";

// A blocking route (Cache Components): nothing can show before the session is
// known, so the page is rendered whole per request instead of streaming a
// shell first. Without this Next warns, in dev, about uncached data during
// prerendering on every request.
export const instant = false;

// The tab reads the screen's name under the root layout's template (phase 7 issue 04).
export const metadata: Metadata = { title: "列印練習紙" };

/**
 * The print picker (stage-1 slice 02; phase 4 issue 02 adds 練習種類; phase 8
 * issues 01 and 03 add 我的年級 pinning and 每字寫幾遍; phase 11 adds the
 * words due for review; phase 12 issue 03 the saved count of 一鍵選字): the
 * signed-in user's 未會 生字詞, grouped by 年級 with 我的年級 first, and the 已會
 * words whose review is due, which a 默寫 Sheet offers as 待複習. Selection is
 * client-side until 生成練習紙 persists the session (UX spines IA). A signed-out visitor is sent to /login first
 * (phase 5 issue 03, FR-13).
 */
export default async function PrintPickerPage() {
  const user = await requirePageUser("/print");
  // One reading of the clock: the due words are read with it, and the picker
  // ticks them on a 默寫 Sheet.
  const now = new Date();
  const [rows, dueRows, settings] = await Promise.all([
    listNotKnownShengzi(user.id),
    listDueForReviewShengzi(user.id, now),
    getUserSettings(user.id),
  ]);

  return (
    <AppShell title="列印練習紙" user={user}>
      <div className="mx-auto max-w-4xl px-6 py-6">
        <PrintPicker
          rows={rows}
          dueRows={dueRows}
          myGrade={vocabGradeFor(settings.grade)}
          pickCount={settings.sheetPickCount}
        />
      </div>
    </AppShell>
  );
}
