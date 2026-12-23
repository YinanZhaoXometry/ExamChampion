import type { Metadata } from "next";
import Link from "next/link";

import { ModelFontCredit } from "@/components/model-font";
import { requirePageUser, type SignedInUser } from "@/features/auth/session";
import {
  CopySheetPages,
  PrintButton,
  RecallSheetPages,
  type NotebookItem,
  type NotebookPageData,
} from "@/features/sheet/components";
import { COPY_ROWS, RECALL_ROWS } from "@/features/sheet/constants";
import { gridCells, layoutCopyNotebook, layoutRecallNotebook } from "@/features/sheet/layout";
import { getSession, getSessionItems } from "@/features/sheet/queries";

import { AppShell } from "../../_components/app-shell";

/**
 * The print preview (stage-1 issues 01/03/04; phase 4 issues 01–04; phase 8
 * issues 02–03; phase 12 issues 01–02; phase 15): one A4 page section per
 * page of the Sheet, each drawing its own 14mm margin — on screen a white
 * page, on paper the page itself. The page is the 方格本 of the owner's
 * order of 2026-12-22 (「所有最终列印的纸应该是基于语文的方格本来的，即A4
 * 纸张的主体部分被画上了语文本子的方格，如果有注音则注明在对应的方格的
 * 上方」): the body one lattice of 田字格, a character's pinyin in the band
 * above its own square, a 默寫 hint over the word's first square, the
 * unused squares ruled and blank. The editing strip (拼音, and the hint on a
 * 默寫 Sheet) stands above each page, screen only — it cannot live inside
 * the lattice — and prints nothing. Both kinds are placed on the server
 * (`layoutCopyNotebook` / `layoutRecallNotebook`, the lattice expanded by
 * `gridCells`). Print CSS lives in globals.css. A signed-out visitor is sent
 * to /login first (phase 5 issue 03, FR-13), and only the signed-in user's
 * own Sheet is found (phase 5 issue 04, FR-14).
 */
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * This page prints with no page margin at all (phase 12 issue 02). The
 * Sheet's own `@page` in globals.css asks for 14mm, and a print dialog set
 * to no margins overrides it — the Sheet then started at the paper's edge
 * (the owner's screenshot, 2026-12-06). So the pages draw the margin
 * themselves (`.print-page`), whatever the dialog is set to. It belongs to
 * this page alone: the 數學 sheets still print on the global `@page`.
 */
const PAGE_STYLE = "@page { size: A4 portrait; margin: 0; }";

// A blocking route (Cache Components): nothing can show before the session is
// known, so the page is rendered whole per request instead of streaming a
// shell first. Without this Next warns, in dev, about uncached data during
// prerendering on every request.
export const instant = false;

// ASCII only, and absolute: a browser may print the page title in its
// header, and a Chinese word here could be a character the Sheet asks the
// child to write (RULE-4). The root template does not touch an absolute title.
export const metadata: Metadata = { title: { absolute: "Exam Champion" } };

export default async function PrintPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requirePageUser(`/print/${id}`);
  if (!UUID_RE.test(id)) {
    return <NotFound user={user} />;
  }

  // Another user's Sheet reads as not found; nobody is told whose it is.
  const [session] = await getSession(id, user.id);
  if (!session) {
    return <NotFound user={user} />;
  }

  const items = await getSessionItems(id, user.id);
  const recall = session.kind === "recall";
  const askedTexts = items.map((item) => item.text);
  const sheetItems: NotebookItem[] = items.map(({ id, text, pinyin, shengziId, hint }) => ({
    id,
    text,
    pinyin,
    shengziId,
    hint: hint ?? "",
  }));

  const rows = recall ? RECALL_ROWS : COPY_ROWS;
  const laid = recall
    ? layoutRecallNotebook(sheetItems)
    : layoutCopyNotebook(sheetItems, session.repetitions);
  const pages: NotebookPageData[] = laid.map((page) => ({
    pageNumber: page.pageNumber,
    items: page.placements.map((placement) => placement.item),
    cells: gridCells(page.placements, rows),
  }));

  return (
    <AppShell
      title="練習紙預覽"
      user={user}
      actions={
        <PrintButton />
      }
    >
      <style>{PAGE_STYLE}</style>
      <div className="print-hidden">
        <Link href="/list" className="text-sm text-muted-foreground hover:text-foreground">
          返回字庫
        </Link>
        <p className="mt-1 text-xs text-caption-soft">
          方格本式樣：A4 的主體是連續的田字格，拼音在每個字自己的方格上方。A4、直向。
        </p>
        {/* A 抄寫 Sheet shows model characters, so its preview carries the
            font's credit (phase 16, CC BY 4.0); a 默寫 Sheet shows none. */}
        {!recall && (
          <div className="mt-1">
            <ModelFontCredit />
          </div>
        )}
      </div>
      <div className="print-sheet">
        {recall ? (
          <RecallSheetPages pages={pages} askedTexts={askedTexts} />
        ) : (
          <CopySheetPages pages={pages} />
        )}
      </div>
    </AppShell>
  );
}

/** Another user's Sheet, or none: the line stays, inside the shell (phase 9). */
function NotFound({ user }: { user: SignedInUser }) {
  return (
    <AppShell title="練習紙預覽" user={user}>
      <div>
        <p className="text-sm text-[#64748b]">找不到這份練習紙</p>
        <Link href="/list" className="mt-2 inline-block text-sm text-[#4f46e5]">
          返回字庫
        </Link>
      </div>
    </AppShell>
  );
}
