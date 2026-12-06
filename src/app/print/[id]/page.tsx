import type { Metadata } from "next";
import Link from "next/link";

import { requirePageUser, type SignedInUser } from "@/features/auth/session";
import { CopyBlock, PrintButton, RecallBlock } from "@/features/sheet/components";
import { copyPerPage, layoutRecall, layoutSheet } from "@/features/sheet/layout";
import { getSession, getSessionItems } from "@/features/sheet/queries";

import { AppShell } from "../../_components/app-shell";

/**
 * The print preview (stage-1 issues 01/03/04; phase 4 issues 01–04; phase 8
 * issues 02–03; phase 12 issues 01–02): one A4 page section per page of the
 * Sheet, each drawing its own 14mm margin — on screen a white page, on paper
 * the page itself. A copy Sheet is paginated by a count of blocks, two
 * columns: one row per 生字詞, each character's pinyin above its own 田字格
 * with the character inside, then the Sheet's 每字寫幾遍 empty rows. A recall
 * Sheet is packed (`layoutRecall`): each 生字詞 a `RecallBlock` as wide as its
 * characters — the hint, every character the Sheet asks for as □ (RULE-4),
 * and one empty box per character with its pinyin above it, never the 生字詞
 * itself — the words running side by side and wrapping, row after row. Print
 * CSS lives in globals.css. A signed-out visitor is sent to /login first
 * (phase 5 issue 03, FR-13), and only the signed-in user's own Sheet is found
 * (phase 5 issue 04, FR-14). The page shell above the toolbar is screen-only
 * (phase 7 issue 02): the paper is the Sheet alone.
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
  const copyPages = recall ? [] : layoutSheet(items, copyPerPage(session.repetitions));
  const recallPages = recall ? layoutRecall(items) : [];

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
          {recall
            ? "用瀏覽器的列印功能列印這張默寫練習紙；A4、直向。拼音和提示可直接改，離開欄位即保存。"
            : "用瀏覽器的列印功能（⌘P）列印這張練習紙；A4、直向。拼音可直接改，離開欄位即保存。"}
        </p>
      </div>
      <div className="print-sheet">
        {recall
          ? recallPages.map((page) => (
              <section key={page.pageNumber} className="print-page">
                <div className="sheet-rows">
                  {page.rows.map((row, index) => (
                    <div key={index} className="sheet-row">
                      {row.blocks.map((item) => (
                        <div key={item.id} className="min-w-0 max-w-full break-inside-avoid">
                          <RecallBlock
                            itemId={item.id}
                            text={item.text}
                            initialPinyin={item.pinyin}
                            shengziId={item.shengziId}
                            initialHint={item.hint ?? ""}
                            askedTexts={askedTexts}
                          />
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </section>
            ))
          : copyPages.map((page) => (
              <section key={page.pageNumber} className="print-page">
                <div className="grid grid-cols-2 auto-rows-fr gap-4">
                  {page.blocks.map((item) => (
                    <div key={item.id} className="break-inside-avoid">
                      <CopyBlock
                        itemId={item.id}
                        text={item.text}
                        initialPinyin={item.pinyin}
                        repetitions={session.repetitions}
                      />
                    </div>
                  ))}
                </div>
              </section>
            ))}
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
