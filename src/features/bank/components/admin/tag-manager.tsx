"use client";

import { useActionState, useRef } from "react";

import { addTag, type AddTagResult } from "../../actions/add-tag";
import type { TagRecord } from "../../queries";

/**
 * 標籤管理（FR-4）：年級／知識點 chip 清單 + 新增表單，走 addTag Server Action。
 */
export function TagManager({ tags }: { tags: TagRecord[] }) {
  const formRef = useRef<HTMLFormElement>(null);
  const gradeTags = tags.filter((t) => t.kind === "grade");
  const topicTags = tags.filter((t) => t.kind === "topic");

  const [state, formAction, pending] = useActionState<
    AddTagResult | null,
    FormData
  >(async (_prev, formData) => {
    const result = await addTag({
      kind: String(formData.get("kind") ?? "") as "grade" | "topic",
      name: String(formData.get("name") ?? ""),
    });
    if (result.ok) {
      formRef.current?.reset();
    }
    return result;
  }, null);

  return (
    <div className="rounded-2xl border border-[#e2e8f0] bg-white p-6">
      <div className="space-y-3">
        <TagGroup label="年級標籤" tags={gradeTags} emptyText="尚未建立年級標籤" />
        <TagGroup label="知識點標籤" tags={topicTags} emptyText="尚未建立知識點標籤" />
      </div>

      <form
        ref={formRef}
        action={formAction}
        className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#f1f5f9] pt-4"
      >
        <select
          name="kind"
          className="rounded-xl border border-[#e2e8f0] bg-white px-3 py-2 text-sm outline-none focus:border-[#2563eb]"
          aria-label="標籤類型"
        >
          <option value="grade">年級</option>
          <option value="topic">知識點</option>
        </select>
        <input
          name="name"
          required
          maxLength={60}
          placeholder="例：P4 或 分數比較"
          className="min-w-40 flex-1 rounded-xl border border-[#e2e8f0] px-3 py-2 text-sm outline-none focus:border-[#2563eb]"
          aria-label="標籤名稱"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-[#2563eb] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? "新增中…" : "新增標籤"}
        </button>
        {state && !state.ok ? (
          <p className="w-full text-xs text-[#b91c1c]">{state.error}</p>
        ) : null}
        {state && state.ok ? (
          <p className="w-full text-xs text-[#166534]">標籤已新增。</p>
        ) : null}
      </form>
    </div>
  );
}

function TagGroup({
  label,
  tags,
  emptyText,
}: {
  label: string;
  tags: TagRecord[];
  emptyText: string;
}) {
  return (
    <div>
      <h4 className="mb-2 text-sm font-semibold text-[#334155]">{label}</h4>
      {tags.length === 0 ? (
        <p className="text-xs text-[#94a3b8]">{emptyText}</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag.id}
              className="inline-flex items-center rounded-full bg-[#f1f5f9] px-3 py-1 text-xs font-medium text-[#475569]"
            >
              {tag.name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
