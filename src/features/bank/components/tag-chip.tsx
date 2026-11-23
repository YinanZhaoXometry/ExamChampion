import type { BankTagSummary } from "../queries";

/**
 * 標籤 chip（FR-4 / spec B8）：年級與知識點用色調區分。
 */
export function TagChip({ tag }: { tag: Pick<BankTagSummary, "kind" | "name"> }) {
  if (tag.kind === "grade") {
    return (
      <span className="inline-flex items-center rounded-full bg-[#dbeafe] px-2 py-0.5 text-xs font-medium text-[#1e40af]">
        {tag.name}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-[#f1f5f9] px-2 py-0.5 text-xs font-medium text-[#475569]">
      {tag.name}
    </span>
  );
}
