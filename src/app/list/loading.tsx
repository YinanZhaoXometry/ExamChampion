/*
 * Loading state for /list (EXPERIENCE.md State Patterns): one skeleton card
 * per 年級, rows in the divider fill, resolving in place on data.
 */
const GRADE_SKELETONS = ["小一", "小二", "小三", "小四", "小五", "小六"];

export default function ListLoading() {
  return (
    <div className="min-h-screen bg-[#f6f7fb]">
      <header className="border-b border-[#e2e8f0] bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <h1 className="text-lg font-extrabold text-[#1e293b]">字庫</h1>
        </div>
      </header>
      <main className="mx-auto max-w-4xl space-y-4 px-6 py-6" aria-busy>
        {GRADE_SKELETONS.map((label) => (
          <section
            key={label}
            className="rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-[#dbeafe] px-2.5 py-0.5 text-xs font-bold text-[#1e40af]">
                {label}
              </span>
              <span className="text-xs font-bold text-[#94a3b8]">…</span>
            </div>
            <div className="mt-3 space-y-2">
              <div className="h-4 w-1/3 rounded bg-[#f1f5f9]" />
              <div className="h-4 w-1/4 rounded bg-[#f1f5f9]" />
            </div>
          </section>
        ))}
      </main>
    </div>
  );
}
