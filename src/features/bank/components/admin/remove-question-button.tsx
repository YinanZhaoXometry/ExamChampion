"use client";

import { useActionState } from "react";

import {
  removeQuestion,
  type RemoveQuestionResult,
} from "../../actions/remove-question";

/**
 * 管理端「下架」按鈕（FR-37 / spec B6）：軟刪，確認後呼叫 Server Action。
 */
export function RemoveQuestionButton({ questionId }: { questionId: string }) {
  const [state, formAction, pending] = useActionState<
    RemoveQuestionResult | null,
    FormData
  >(async (_prev, formData) => {
    return removeQuestion({
      questionId: String(formData.get("questionId") ?? ""),
    });
  }, null);

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (!window.confirm("確定下架這道題目？下架後學生端不再顯示。")) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="questionId" value={questionId} />
      <button
        type="submit"
        disabled={pending}
        className="rounded-full border border-[#fecaca] bg-white px-3 py-1 text-xs font-medium text-[#b91c1c] transition-colors hover:bg-[#fef2f2] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pending ? "處理中…" : "下架"}
      </button>
      {state && !state.ok ? (
        <p className="mt-1 text-xs text-[#b91c1c]">{state.error}</p>
      ) : null}
    </form>
  );
}
