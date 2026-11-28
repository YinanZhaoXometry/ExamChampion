import Link from "next/link";

import { requirePageUser } from "@/features/auth/session";
import { CopyBlock, PrintButton, RecallBlock } from "@/features/sheet/components";
import { layoutSheet } from "@/features/sheet/layout";
import { getSession, getSessionItems } from "@/features/sheet/queries";

import { UserCorner } from "../../_components/user-corner";

/**
 * The print preview (stage-1 issues 01/03/04; phase 4 issues 01–04): the
 * session's items paginated by `layoutSheet` — one A4 page section per page,
 * ten blocks in a 2×5 grid — with a correctable pinyin input per block. A
 * copy Sheet puts the model 生字詞 in box one of each 田字格 row. A recall
 * Sheet is a `RecallBlock` per 生字詞: the hint, every character the Sheet
 * asks for as □ (RULE-4), and four empty boxes — never the 生字詞 itself.
 * Print CSS lives in globals.css. A signed-out visitor is sent to /login
 * first (phase 5 issue 03, FR-13), and only the signed-in user's own Sheet
 * is found (phase 5 issue 04, FR-14).
 */
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// A blocking route (Cache Components): nothing can show before the session is
// known, so the page is rendered whole per request instead of streaming a
// shell first. Without this Next warns, in dev, about uncached data during
// prerendering on every request.
export const instant = false;

// ASCII only: a browser may print the page title in its header, and a
// Chinese word here could be a character the Sheet asks the child to write
// (RULE-4).
export const metadata = { title: "Exam Champion" };

export default async function PrintPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requirePageUser(`/print/${id}`);
  if (!UUID_RE.test(id)) {
    return <NotFound />;
  }

  // Another user's Sheet reads as not found; nobody is told whose it is.
  const [session] = await getSession(id, user.id);
  if (!session) {
    return <NotFound />;
  }

  const items = await getSessionItems(id, user.id);
  const pages = layoutSheet(items);
  const recall = session.kind === "recall";
  const askedTexts = items.map((item) => item.text);

  return (
    <div className="min-h-screen bg-[#f6f7fb]">
      <div className="print-hidden mx-auto flex max-w-4xl items-end justify-between gap-6 px-6 py-4">
        <div>
          <Link href="/list" className="text-sm text-[#64748b] hover:text-[#1e293b]">
            返回字庫
          </Link>
          <p className="mt-1 text-xs text-[#94a3b8]">
            {recall
              ? "用瀏覽器的列印功能列印這張默寫練習紙；A4、直向。拼音和提示可直接改，離開欄位即保存。"
              : "用瀏覽器的列印功能（⌘P）列印這張練習紙；A4、直向。拼音可直接改，離開欄位即保存。"}
          </p>
        </div>
        <div className="print-hidden flex shrink-0 items-center gap-4">
          <UserCorner email={user.email} />
          <PrintButton />
        </div>
      </div>
      <div className="print-sheet mx-auto max-w-3xl bg-white p-6">
        {pages.map((page) => (
          <section key={page.pageNumber} className="break-after-page last:break-after-auto">
            <div className="grid grid-cols-2 grid-rows-5 gap-4">
              {page.blocks.map((item) => (
                <div key={item.id} className="break-inside-avoid">
                  {recall ? (
                    <RecallBlock
                      itemId={item.id}
                      text={item.text}
                      initialPinyin={item.pinyin}
                      shengziId={item.shengziId}
                      initialHint={item.hint ?? ""}
                      askedTexts={askedTexts}
                    />
                  ) : (
                    <CopyBlock
                      itemId={item.id}
                      text={item.text}
                      initialPinyin={item.pinyin}
                    />
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="min-h-screen bg-[#f6f7fb] p-6">
      <p className="text-sm text-[#64748b]">找不到這份練習紙</p>
      <Link href="/list" className="text-sm text-[#4f46e5]">
        返回字庫
      </Link>
    </div>
  );
}
