"use client";

import { useActionState, useState } from "react";

import {
  createQuestion,
  type CreateQuestionResult,
} from "../../actions/create-question";
import type { TagRecord } from "../../queries";

/**
 * 管理端新增題目彈窗（FR-3）：欄位＝標題／年級／知識點／Markdown 題幹／答案／解析。
 * 走 createQuestion 唯一寫入口（spec B4）；origin/uploader/status 由服務端裁定。
 * 管理員建立的題目設為公開（學生端 /bank 公開讀可見）。
 */
export function CreateQuestionDialog({
  gradeTags,
  topicTags,
}: {
  gradeTags: TagRecord[];
  topicTags: TagRecord[];
}) {
  const [open, setOpen] = useState(false);
  const [gradeTagId, setGradeTagId] = useState("");
  const [topicIds, setTopicIds] = useState<string[]>([]);
  const [state, formAction, pending] = useActionState<
    CreateQuestionResult | null,
    FormData
  >(async (_prev, formData) => {
    const result = await createQuestion({
      title: String(formData.get("title") ?? ""),
      bodyMd: String(formData.get("bodyMd") ?? ""),
      answerMd: String(formData.get("answerMd") ?? ""),
      analysisMd: String(formData.get("analysisMd") ?? "").trim() || undefined,
      tagIds: [...(gradeTagId ? [gradeTagId] : []), ...topicIds],
      visibility: "public",
    });
    if (result.ok) {
      setOpen(false);
      setGradeTagId("");
      setTopicIds([]);
    }
    return result;
  }, null);

  const toggleTopic = (tagId: string) => {
    setTopicIds((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId],
    );
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-full bg-[#4f46e5] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#4338ca]"
      >
        ＋ 新增題目
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          onClick={() => setOpen(false)}
          role="presentation"
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-lg"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="新增題目"
          >
            <h3 className="text-lg font-extrabold text-[#1e293b]">新增題目</h3>
            <form action={formAction} className="mt-4 space-y-4">
              <label className="block">
                <span className="mb-1 block text-sm font-medium text-[#334155]">
                  標題
                </span>
                <input
                  name="title"
                  required
                  maxLength={120}
                  className="w-full rounded-xl border border-[#e2e8f0] px-3 py-2 text-sm outline-none focus:border-[#4f46e5]"
                  placeholder="例：雞兔同籠的基本解法"
                />
              </label>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-sm font-medium text-[#334155]">
                    年級
                  </span>
                  <select
                    value={gradeTagId}
                    onChange={(event) => setGradeTagId(event.target.value)}
                    className="w-full rounded-xl border border-[#e2e8f0] bg-white px-3 py-2 text-sm outline-none focus:border-[#4f46e5]"
                  >
                    <option value="">不指定</option>
                    {gradeTags.map((tag) => (
                      <option key={tag.id} value={tag.id}>
                        {tag.name}
                      </option>
                    ))}
                  </select>
                </label>
                <div>
                  <span className="mb-1 block text-sm font-medium text-[#334155]">
                    知識點（可多選）
                  </span>
                  {topicTags.length === 0 ? (
                    <p className="text-xs text-[#94a3b8]">
                      尚無知識點標籤，請先在下方標籤管理新增。
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {topicTags.map((tag) => {
                        const active = topicIds.includes(tag.id);
                        return (
                          <button
                            key={tag.id}
                            type="button"
                            onClick={() => toggleTopic(tag.id)}
                            aria-pressed={active}
                            className={
                              active
                                ? "rounded-full bg-[#4f46e5] px-3 py-1 text-xs font-medium text-white"
                                : "rounded-full border border-[#e2e8f0] bg-white px-3 py-1 text-xs font-medium text-[#475569] hover:border-[#4f46e5]"
                            }
                          >
                            {tag.name}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <label className="block">
                <span className="mb-1 block text-sm font-medium text-[#334155]">
                  題幹（Markdown）
                </span>
                <textarea
                  name="bodyMd"
                  required
                  rows={5}
                  className="w-full rounded-xl border border-[#e2e8f0] px-3 py-2 font-mono text-sm outline-none focus:border-[#4f46e5]"
                  placeholder="支援 Markdown、$…$ 數學式"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-sm font-medium text-[#334155]">
                  答案（Markdown）
                </span>
                <textarea
                  name="answerMd"
                  required
                  rows={2}
                  className="w-full rounded-xl border border-[#e2e8f0] px-3 py-2 font-mono text-sm outline-none focus:border-[#4f46e5]"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-sm font-medium text-[#334155]">
                  解析（Markdown，選填）
                </span>
                <textarea
                  name="analysisMd"
                  rows={4}
                  className="w-full rounded-xl border border-[#e2e8f0] px-3 py-2 font-mono text-sm outline-none focus:border-[#4f46e5]"
                />
              </label>

              {state && !state.ok ? (
                <p className="rounded-xl bg-[#fef2f2] px-3 py-2 text-sm text-[#b91c1c]">
                  {state.error}
                </p>
              ) : null}

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-full border border-[#e2e8f0] bg-white px-4 py-2 text-sm font-medium text-[#475569] hover:bg-[#f8fafc]"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={pending}
                  className="rounded-full bg-[#4f46e5] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#4338ca] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {pending ? "建立中…" : "建立"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
