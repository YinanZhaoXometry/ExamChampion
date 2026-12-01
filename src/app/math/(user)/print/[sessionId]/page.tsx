import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";

import { AppHeader } from "@/app/_components/app-header";
import {
  PrintDetailActions,
  PrintDetailBody,
  PrintDetailProvider,
} from "@/features/print/components";
import { getSessionDetail } from "@/features/print";
import { getLightsWindow } from "@/features/settings";
import { recordAttempt } from "@/features/transitions";

import { auth } from "@/features/auth";

// 讀會話與數據的頁面宣告為可阻塞（同 /book、/bank 約定）。
export const instant = false;

// The tab reads the screen's name under the root layout's template (phase 7 issue 04).
export const metadata: Metadata = { title: "列印練習" };

/**
 * /print/[sessionId] 詳情頁（FR-30..32 / spec B3/B6 / ticket 02）：路由殼
 * 只做組裝（AD-11）——會話+題目全量+批改登記+掌握/紅綠燈（print queries，
 * 內部經 practice/settings 唯一出口）→ 交給 feature 客戶端組件渲染屏幕殼
 * 與 #print-sheet 打印視圖（@media print 僅渲染後者）。
 * `?only=<ordinal>` 單題打印（spec B3）；無參數打印全冊（每題一頁）。
 */
export default async function PrintSessionPage({
  params,
  searchParams,
}: {
  params: Promise<{ sessionId: string }>;
  searchParams: Promise<{ only?: string | string[] }>;
}) {
  const { sessionId } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  const userId = session.user.id;

  const detail = await getSessionDetail(userId, sessionId);
  if (!detail) notFound();

  // ?only=<ordinal>：僅接受存在的 ordinal，其餘容錯為全冊（spec B3）。
  const sp = await searchParams;
  const onlyRaw = Array.isArray(sp.only) ? sp.only[0] : sp.only;
  const onlyParsed = onlyRaw ? Number.parseInt(onlyRaw, 10) : Number.NaN;
  const onlyOrdinal =
    Number.isInteger(onlyParsed) &&
    detail.items.some((i) => i.ordinal === onlyParsed)
      ? onlyParsed
      : null;

  const lightsWindow = await getLightsWindow(userId);

  return (
    <PrintDetailProvider
      session={{
        id: detail.id,
        title: detail.title,
        sessionDate: detail.sessionDate,
        status: detail.status,
        derivedDone: detail.derivedDone,
        total: detail.total,
        graded: detail.graded,
      }}
      items={detail.items}
      lightsWindow={lightsWindow}
      onlyOrdinal={onlyOrdinal}
      onGradeItem={recordAttempt}
    >
      {/* 頁面外殼與屏幕內容不上紙（phase 7 issue 03）；打印視圖由 provider 渲染在這個殼之外。 */}
      <div className="min-h-screen bg-[#f6f7fb]">
        <div className="print-hidden">
          <AppHeader title={detail.title} user={session.user}>
            <PrintDetailActions />
          </AppHeader>
        </div>
        <div className="print-hidden">
          <PrintDetailBody />
        </div>
      </div>
    </PrintDetailProvider>
  );
}
