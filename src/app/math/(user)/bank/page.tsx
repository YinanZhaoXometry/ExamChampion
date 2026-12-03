import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { getUserDisplayNames } from "@/features/auth";
import { listBankQuestions, listTags } from "@/features/bank";
import { BankFilterChips } from "@/features/bank/components/bank-filter-chips";
import { BankQuestionList } from "@/features/bank/components/bank-question-list";
import { isInBook } from "@/features/book";
import { AddToBookButton } from "@/features/book/components";
import { QuickPrintButton } from "@/features/print/components";
import { curateStudyBook } from "@/features/transitions";
import { AppShell } from "@/app/_components/app-shell";
import { auth } from "@/features/auth";
import { signedInUserOf } from "@/features/auth/session";

// 讀會話與數據的頁面宣告為可阻塞（同 src/app/page.tsx 的 instant 約定）。
export const instant = false;

// 分頁標題：本頁的名字套上根佈局的模板（phase 7 issue 04）。
export const metadata: Metadata = { title: "題庫" };

/**
 * /bank 學生端題庫瀏覽（FR-5/33/36 / ticket 03）。
 * - 篩選（年級／知識點）走 URL searchParams（?grade=<tagId>&topic=<tagId>）：
 *   可分享、刷新穩定；不存在/過期的標籤 id 容錯為不篩選。
 * - 只讀公開且 active 的題（listBankQuestions 口徑）；removed 永不出現。
 * - 路由層組合（AD-11）：bank queries + auth 署名顯示名 + book.isInBook
 *   「已在學習本」徽章集合（spec B8/B9）；導入按鈕以 book 客戶端組件作
 *   render slot 注入（bank 不 import book，避免 feature 反向依賴）。
 */
export default async function BankPage({
  searchParams,
}: {
  searchParams: Promise<{ grade?: string | string[]; topic?: string | string[] }>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) redirect("/login");

  const params = await searchParams;
  const allTags = await listTags(session.user.id);
  const gradeTags = allTags.filter((t) => t.kind === "grade");
  const topicTags = allTags.filter((t) => t.kind === "topic");

  const gradeParam = firstParam(params.grade);
  const topicParam = firstParam(params.topic);
  const activeGradeId = gradeTags.find((t) => t.id === gradeParam)?.id;
  // By id first, then by name (phase 9 issue 02): the sidebar's 奧數 links
  // /math/bank?topic=奧數. A name the bank does not know simply does not
  // filter, same as no param — the link never dead-ends.
  const activeTopicId =
    topicTags.find((t) => t.id === topicParam)?.id ??
    (topicParam ? topicTags.find((t) => t.name === topicParam)?.id : undefined);

  const questions = await listBankQuestions(session.user.id, {
    gradeTagId: activeGradeId,
    topicTagId: activeTopicId,
  });
  // 署名顯示名在取題後組合（AD-11：跨 feature 數據在路由層取數組合）。
  const uploaderNames = await getUserDisplayNames([
    ...new Set(questions.map((q) => q.uploaderId)),
  ]);
  // 「已在學習本」徽章（FR-36 / spec B9）：任一學習本命中即 in。
  const inBookIds = await isInBook(
    session.user.id,
    questions.map((q) => q.id),
  );

  return (
    <AppShell title="題庫" user={signedInUserOf(session.user)}>
      <div className="mx-auto max-w-4xl space-y-6 px-6 py-6">
        <p className="text-sm text-[#64748b]">
          瀏覽公開題庫，按年級與知識點篩選；點「＋匯入學習本」收進你的學習本。
        </p>

        <section className="rounded-2xl border border-[#e2e8f0] bg-white p-4">
          <BankFilterChips
            gradeTags={gradeTags}
            topicTags={topicTags}
            activeGradeId={activeGradeId}
            activeTopicId={activeTopicId}
          />
        </section>

        <BankQuestionList
          questions={questions}
          uploaderNames={uploaderNames}
          inBookIds={inBookIds}
          importButton={(questionId) => (
            <AddToBookButton
              questionId={questionId}
              onCurateBook={curateStudyBook}
            />
          )}
          printButton={(questionId) => (
            <QuickPrintButton questionId={questionId} />
          )}
        />
      </div>
    </AppShell>
  );
}

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}
