import Link from "next/link";

import type { TagRecord } from "../queries";

/**
 * 題庫篩選 chips（FR-5 / ticket 03）：年級／知識點以 URL searchParams
 * 表達（/bank?grade=<tagId>&topic=<tagId>）——可分享、刷新穩定；
 * 「全部」清空對應參數並保留另一維。
 */
function bankUrl(
  active: { gradeId?: string; topicId?: string },
  patch: { gradeId?: string | null; topicId?: string | null },
): string {
  const gradeId =
    patch.gradeId === undefined ? active.gradeId : (patch.gradeId ?? undefined);
  const topicId =
    patch.topicId === undefined ? active.topicId : (patch.topicId ?? undefined);
  const params = new URLSearchParams();
  if (gradeId) params.set("grade", gradeId);
  if (topicId) params.set("topic", topicId);
  const qs = params.toString();
  return qs ? `/math/bank?${qs}` : "/math/bank";
}

export function BankFilterChips({
  gradeTags,
  topicTags,
  activeGradeId,
  activeTopicId,
}: {
  gradeTags: TagRecord[];
  topicTags: TagRecord[];
  activeGradeId?: string;
  activeTopicId?: string;
}) {
  const active = { gradeId: activeGradeId, topicId: activeTopicId };

  return (
    <div className="space-y-3">
      <FilterRow
        label="年級"
        tags={gradeTags}
        activeId={activeGradeId}
        allHref={bankUrl(active, { gradeId: null })}
        chipHref={(id) => bankUrl(active, { gradeId: id })}
      />
      <FilterRow
        label="知識點"
        tags={topicTags}
        activeId={activeTopicId}
        allHref={bankUrl(active, { topicId: null })}
        chipHref={(id) => bankUrl(active, { topicId: id })}
      />
    </div>
  );
}

function FilterRow({
  label,
  tags,
  activeId,
  allHref,
  chipHref,
}: {
  label: string;
  tags: TagRecord[];
  activeId?: string;
  allHref: string;
  chipHref: (id: string) => string;
}) {
  if (tags.length === 0) return null;

  const chipClass = (active: boolean) =>
    active
      ? "inline-flex items-center rounded-full bg-[#4f46e5] px-3 py-1.5 text-xs font-semibold text-white"
      : "inline-flex items-center rounded-full border border-[#e2e8f0] bg-white px-3 py-1.5 text-xs font-medium text-[#475569] transition-colors hover:border-[#4f46e5]";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-semibold text-[#94a3b8]">{label}</span>
      <Link href={allHref} className={chipClass(!activeId)}>
        全部
      </Link>
      {tags.map((tag) => (
        <Link
          key={tag.id}
          href={chipHref(tag.id)}
          className={chipClass(activeId === tag.id)}
        >
          {tag.name}
        </Link>
      ))}
    </div>
  );
}
