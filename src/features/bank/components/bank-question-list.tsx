import type { ReactNode } from "react";

import type { BankQuestionListItem } from "../queries";
import { OriginBadge } from "./origin-badge";
import { TagChip } from "./tag-chip";
import { VoteButtons } from "./vote-buttons";

/**
 * 學生端題庫列表（FR-33/36 / ticket 03）：標題、標籤 chip、來源署名、
 * 頂踩投票（FR-35，epic-08：👍/👎 按鈕 + myVote 高亮，official 顯示
 * 「官方維護」無投票）、「已在學習本」徽章與「＋匯入學習本」按鈕。
 *
 * `inBookIds` 由路由層經 book feature 導出面計算後傳入（AD-11：
 * book.isInBook + bank.listBankQuestions 在路由層組合，不做 feature↔feature
 * 反向調用）；`importButton` / `printButton` 同樣由路由層注入（book / print
 * 的客戶端按鈕組件作 render slot——bank 不 import book/print，動作歸所屬
 * feature、組合歸路由層；printButton 為 epic 07 單題列印入口，FR-29）。
 * 皆不傳時維持佔位（對應 feature 未接入的場景）。
 */
export function BankQuestionList({
  questions,
  uploaderNames,
  inBookIds,
  importButton,
  printButton,
}: {
  questions: BankQuestionListItem[];
  uploaderNames?: Record<string, string>;
  inBookIds?: ReadonlySet<string>;
  importButton?: (questionId: string) => ReactNode;
  printButton?: (questionId: string) => ReactNode;
}) {
  if (questions.length === 0) {
    return (
      <div className="rounded-2xl border border-[#e2e8f0] bg-white p-8 text-center text-sm text-[#64748b]">
        沒有符合條件的題目——換個年級或知識點篩選看看。
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {questions.map((question) => {
        const inBook = inBookIds?.has(question.id) ?? false;
        return (
          <li
            key={question.id}
            className="rounded-2xl border border-[#e2e8f0] bg-white p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-sm font-bold text-[#1e293b]">
                {question.title}
              </h3>
              {inBook ? (
                <span className="shrink-0 inline-flex items-center rounded-full bg-[#dcfce7] px-2 py-0.5 text-xs font-medium text-[#166534]">
                  已在學習本
                </span>
              ) : null}
            </div>

            {question.tags.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {question.tags.map((tag) => (
                  <TagChip key={tag.id} tag={tag} />
                ))}
              </div>
            ) : null}

            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-[#f1f5f9] pt-3">
              <OriginBadge
                origin={question.origin}
                uploaderName={uploaderNames?.[question.uploaderId]}
              />
              <VoteButtons
                questionId={question.id}
                origin={question.origin}
                upCount={question.upCount}
                downCount={question.downCount}
                myVote={question.myVote}
              />
              <span className="ml-auto flex items-center gap-2">
                {printButton ? printButton(question.id) : null}
                {inBook ? null : importButton ? (
                  importButton(question.id)
                ) : (
                  <button
                    type="button"
                    disabled
                    title="學習本上線後可用"
                    className="cursor-not-allowed rounded-full border border-[#e2e8f0] bg-white px-3 py-1 text-xs font-medium text-[#94a3b8]"
                  >
                    ＋匯入學習本
                  </button>
                )}
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
