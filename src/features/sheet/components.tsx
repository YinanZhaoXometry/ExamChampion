/**
 * 田字格 — the practice grid box (DESIGN.md, Sheet block): a square with a
 * solid outer border and the dashed center cross; the model 生字詞 sits in
 * the box in system Kai when one is given.
 */
export function Tianzige({ char }: { char?: string }) {
  return (
    <div className="relative aspect-square w-full border-2 border-[#94a3b8]">
      <div className="absolute left-1/2 top-0 bottom-0 w-px border-l border-dashed border-[#94a3b8]" />
      <div className="absolute top-1/2 left-0 right-0 h-px border-t border-dashed border-[#94a3b8]" />
      {char && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="kai-char leading-none text-[#1e293b]">{char}</span>
        </div>
      )}
    </div>
  );
}
