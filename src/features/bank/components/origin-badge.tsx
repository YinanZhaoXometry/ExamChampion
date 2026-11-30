/**
 * 題目來源徽章（FR-36 / spec B8）：⭐官方 / 👤上傳者署名 / 🤖AI 生成。
 * uploaderName 由路由層經 auth feature 組合傳入（AD-11）。
 */
export function OriginBadge({
  origin,
  uploaderName,
}: {
  origin: "official" | "community" | "ai";
  uploaderName?: string | null;
}) {
  if (origin === "official") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#fef3c7] px-2 py-0.5 text-xs font-medium text-[#92400e]">
        ⭐ 官方
      </span>
    );
  }
  if (origin === "ai") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#e0e7ff] px-2 py-0.5 text-xs font-medium text-[#3730a3]">
        🤖 AI 生成
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#dcfce7] px-2 py-0.5 text-xs font-medium text-[#166534]">
      👤 {uploaderName ?? "社群"}
    </span>
  );
}
