import type { AdminQuestionListItem } from "../../queries";
import { OriginBadge } from "../origin-badge";
import { TagChip } from "../tag-chip";
import { RemoveQuestionButton } from "./remove-question-button";

/**
 * 管理端題目表格（FR-3/FR-37）：標題／年級／知識點／來源／操作。
 * 編輯與列印為佔位按鈕（隨後續 epic 落地）；下架＝軟刪（spec B6）。
 */
export function AdminQuestionTable({
  questions,
}: {
  questions: AdminQuestionListItem[];
}) {
  if (questions.length === 0) {
    return (
      <div className="rounded-2xl border border-[#e2e8f0] bg-white p-8 text-center text-sm text-[#64748b]">
        尚未有任何題目——先建立年級／知識點標籤，再新增第一道題目。
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-[#e2e8f0] bg-white">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-[#e2e8f0] text-xs uppercase tracking-wide text-[#94a3b8]">
            <th className="px-4 py-3 font-semibold">標題</th>
            <th className="px-4 py-3 font-semibold">年級</th>
            <th className="px-4 py-3 font-semibold">知識點</th>
            <th className="px-4 py-3 font-semibold">來源</th>
            <th className="px-4 py-3 font-semibold">操作</th>
          </tr>
        </thead>
        <tbody>
          {questions.map((question) => {
            const gradeTags = question.tags.filter((t) => t.kind === "grade");
            const topicTags = question.tags.filter((t) => t.kind === "topic");
            const removed = question.status === "removed";
            return (
              <tr
                key={question.id}
                className={
                  removed
                    ? "border-b border-[#f1f5f9] align-top opacity-60 last:border-b-0"
                    : "border-b border-[#f1f5f9] align-top last:border-b-0"
                }
              >
                <td className="max-w-60 px-4 py-3 font-medium text-[#1e293b]">
                  {question.title}
                  {removed ? (
                    <span className="ml-2 inline-flex items-center rounded-full bg-[#fee2e2] px-2 py-0.5 text-xs font-medium text-[#b91c1c]">
                      已下架
                    </span>
                  ) : null}
                  {question.visibility === "private" ? (
                    <span className="ml-2 inline-flex items-center rounded-full bg-[#f1f5f9] px-2 py-0.5 text-xs font-medium text-[#64748b]">
                      私人
                    </span>
                  ) : null}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {gradeTags.length === 0 ? (
                      <span className="text-xs text-[#cbd5e1]">—</span>
                    ) : (
                      gradeTags.map((tag) => <TagChip key={tag.id} tag={tag} />)
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {topicTags.length === 0 ? (
                      <span className="text-xs text-[#cbd5e1]">—</span>
                    ) : (
                      topicTags.map((tag) => <TagChip key={tag.id} tag={tag} />)
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <OriginBadge origin={question.origin} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap items-start gap-2">
                    <button
                      type="button"
                      disabled
                      title="編輯功能即將上線"
                      className="cursor-not-allowed rounded-full border border-[#e2e8f0] bg-white px-3 py-1 text-xs font-medium text-[#94a3b8]"
                    >
                      編輯
                    </button>
                    <button
                      type="button"
                      disabled
                      title="列印功能隨列印 epic 上線"
                      className="cursor-not-allowed rounded-full border border-[#e2e8f0] bg-white px-3 py-1 text-xs font-medium text-[#94a3b8]"
                    >
                      🖨️ 列印
                    </button>
                    {removed ? null : (
                      <RemoveQuestionButton questionId={question.id} />
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
