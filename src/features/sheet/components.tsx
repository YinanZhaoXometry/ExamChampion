"use client";

import { useState, useTransition } from "react";

import { goToSignIn } from "@/features/auth/client";
import {
  HINT_TOO_LONG_MESSAGE,
  SHENGZI_GONE_MESSAGE,
} from "@/features/list/constants";

import { updateSessionItemPinyin, updateShengziHint } from "./actions";
import {
  BOX_MM,
  HINT_SLOT_MM,
  PINYIN_LINE_MM,
  PROMPT_FLAGS,
  PROMPT_FLAG_SHORT,
  SAVE_FAILED,
  kindLabel,
  type SheetKind,
} from "./constants";
import { isFullyHidden, isNotAReading, needsHint, printedHint } from "./hint";
import { colsFor, type GridCell } from "./layout";
import { syllablesForLine } from "./pinyin";

// The prompt flags' looks (ux-recall-sheet prompt-flag, prompt-flag-blocked):
// amber for a prompt to look at, red for one that prints nothing useful.
const FLAG_ATTENTION = "bg-[#fef3c7] text-[#92400e]";
const FLAG_BLOCKED = "bg-[#fef2f2] text-[#b91c1c]";

/**
 * The Notebook paper's data (phase 15): one 生字詞 of the Sheet and one
 * page — the items in sheet order for the editing strip, the page's full
 * lattice (`gridCells`) for the paper — all plain, from the server.
 */
export type NotebookItem = {
  id: string;
  text: string;
  pinyin: string;
  hint: string;
  /** Null when the 生字詞 is gone: nothing to save a hint to. */
  shengziId: string | null;
};

export type NotebookPageData = {
  pageNumber: number;
  items: NotebookItem[];
  cells: (GridCell | null)[][];
};

/**
 * 種類 chip (phase 4 issue 02; ux-recall-sheet chip-kind): read-only, 抄寫 or
 * 默寫, on a session row and in the marking view.
 */
export function KindChip({ kind }: { kind: SheetKind }) {
  return (
    <span className="rounded-full bg-[#eef2ff] px-2 py-0.5 text-xs font-bold text-[#4f46e5]">
      {kindLabel(kind)}
    </span>
  );
}

/** How long 列印 waits for the model character's font at most (phase 16). */
const FONT_WAIT_MS = 3000;

/**
 * 列印 (ux-sheet-print Print toolbar): opens the browser's own print dialog.
 * Nothing prints by itself — the owner presses it, flags or no flags. It
 * waits for the font first (phase 16): the slices of 自由香港楷書 load on
 * demand, and a print before they arrive would put the system Kai's glyph
 * forms on paper. At most FONT_WAIT_MS — a stalled request never holds the
 * Sheet hostage.
 */
export function PrintButton() {
  const [waiting, setWaiting] = useState(false);

  async function print() {
    setWaiting(true);
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, FONT_WAIT_MS)),
      ]);
    } finally {
      setWaiting(false);
    }
    window.print();
  }

  return (
    <button
      type="button"
      onClick={print}
      disabled={waiting}
      className="shrink-0 rounded-xl bg-[#4f46e5] px-4 py-2 text-sm font-bold text-white hover:bg-[#4338ca]"
    >
      列印
    </button>
  );
}

/* ── the notebook paper (phase 15) ─────────────────────────────────── */

/**
 * The lines of one 生字詞 the paper needs: the pinyin as typed — the paper's
 * pinyin follows the typing, as it has since phase 8 — and the hint as
 * saved, which the paper and the note carry (phase 14: a hint typed in
 * Simplified is saved Traditional, RULE-8, and the paper shows that).
 */
type SheetLines = { pinyin: string; hint: string; savedHint: string };

function initialLines(pages: NotebookPageData[]): Record<string, SheetLines> {
  const lines: Record<string, SheetLines> = {};
  for (const page of pages) {
    for (const item of page.items) {
      lines[item.id] = { pinyin: item.pinyin, hint: item.hint, savedHint: item.hint };
    }
  }
  return lines;
}

/**
 * A 默寫 Sheet on the notebook paper (phase 15; the owner, 2026-12-22): each
 * page keeps its editing strip above it — screen only, the paper is the
 * lattice alone — and the lattice itself: the hint over the word's first
 * square, the pinyin above each square it belongs to, one empty 田字格 per
 * character, the unused squares ruled and blank.
 */
export function RecallSheetPages({
  pages,
  askedTexts,
}: {
  pages: NotebookPageData[];
  askedTexts: string[];
}) {
  const [lines, setLines] = useState<Record<string, SheetLines>>(() => initialLines(pages));
  const setLine = (id: string, patch: Partial<SheetLines>) =>
    setLines((current) => ({ ...current, [id]: { ...current[id], ...patch } }));

  return (
    <>
      {pages.map((page) => {
        const byId = new Map(page.items.map((item) => [item.id, item]));
        return (
          <div key={page.pageNumber}>
            <div className="print-hidden mb-6 flex flex-wrap items-start gap-3">
              <p className="w-full text-xs text-caption-soft">
                這一欄改拼音和提示，離開欄位即保存；下面的紙就是列印的样子。A4、直向，用瀏覽器的列印功能（⌘P）。
              </p>
              {page.items.map((item) => (
                <RecallLineEditor
                  key={item.id}
                  item={item}
                  line={lines[item.id]}
                  askedTexts={askedTexts}
                  onPinyin={(pinyin) => setLine(item.id, { pinyin })}
                  onHintSaved={(savedHint) => setLine(item.id, { savedHint })}
                />
              ))}
            </div>
            <section className="print-page">
              <div className="notebook-grid notebook-recall" data-testid={`sheet-page-${page.pageNumber}`}>
                {page.cells.flatMap((row, r) =>
                  row.map((cell, c) => (
                    <RecallCellView
                      key={`${r}:${c}`}
                      cell={cell}
                      item={cell === null ? null : byId.get(cell.itemId) ?? null}
                      line={cell === null ? null : lines[cell.itemId] ?? null}
                      askedTexts={askedTexts}
                    />
                  )),
                )}
              </div>
            </section>
          </div>
        );
      })}
    </>
  );
}

/**
 * A 抄寫 Sheet on the notebook paper (phase 15): the same lattice — one
 * model square per character, the character inside it and its pinyin above,
 * then the Sheet's 每字寫幾遍 empty squares to copy into — with its editing
 * strip (the pinyin alone) above each page, screen only.
 */
export function CopySheetPages({ pages }: { pages: NotebookPageData[] }) {
  const [lines, setLines] = useState<Record<string, SheetLines>>(() => initialLines(pages));
  const setPinyin = (id: string, pinyin: string) =>
    setLines((current) => ({ ...current, [id]: { ...current[id], pinyin } }));

  return (
    <>
      {pages.map((page) => {
        const byId = new Map(page.items.map((item) => [item.id, item]));
        return (
          <div key={page.pageNumber}>
            <div className="print-hidden mb-6 flex flex-wrap items-start gap-3">
              <p className="w-full text-xs text-caption-soft">
                這一欄改拼音，離開欄位即保存；下面的紙就是列印的样子。A4、直向，用瀏覽器的列印功能（⌘P）。
              </p>
              {page.items.map((item) => (
                <CopyLineEditor
                  key={item.id}
                  item={item}
                  line={lines[item.id]}
                  onPinyin={(pinyin) => setPinyin(item.id, pinyin)}
                />
              ))}
            </div>
            <section className="print-page">
              <div className="notebook-grid notebook-copy" data-testid={`sheet-page-${page.pageNumber}`}>
                {page.cells.flatMap((row, r) =>
                  row.map((cell, c) => (
                    <CopyCellView
                      key={`${r}:${c}`}
                      cell={cell}
                      item={cell === null ? null : byId.get(cell.itemId) ?? null}
                      line={cell === null ? null : lines[cell.itemId] ?? null}
                    />
                  )),
                )}
              </div>
            </section>
          </div>
        );
      })}
    </>
  );
}

/**
 * A blank square of the lattice, ruled exactly like a written one — on a
 * 默寫 Sheet the hint area too, then the band and the 田字格 with its cross —
 * the way a 本子 rules every square the words leave empty (phase 15).
 */
function BlankCell({ withHint }: { withHint: boolean }) {
  return (
    <div className="notebook-cell">
      {withHint && <p className="notebook-hint" />}
      <p className="notebook-band" />
      <div className="notebook-square" />
    </div>
  );
}

/**
 * One square of the 默寫 lattice: the hint over the word's first square, the
 * pinyin band above every square — one syllable over its own square; when
 * the printed line does not split one-to-one the whole line prints across
 * the word's bands instead, never a misaligned square — and the empty 田字格.
 */
function RecallCellView({
  cell,
  item,
  line,
  askedTexts,
}: {
  cell: GridCell | null;
  item: NotebookItem | null;
  line: SheetLines | null;
  askedTexts: string[];
}) {
  if (cell === null || item === null || line === null) {
    return <BlankCell withHint />;
  }
  const chars = Array.from(item.text);
  const printedPinyin = printedHint(line.pinyin, askedTexts);
  const syllables = syllablesForLine(printedPinyin, chars.length);
  const hint = printedHint(line.savedHint, askedTexts);
  const fallback = cell.isFirst && !syllables && printedPinyin.trim() !== "";

  return (
    <div className="notebook-cell">
      <p className="notebook-hint" data-testid={cell.isFirst ? `printed-hint-${item.id}` : undefined}>
        {cell.isFirst ? hint : ""}
      </p>
      <p className="notebook-band">{syllables?.[cell.charIndex] ?? ""}</p>
      {fallback && (
        <p
          className="notebook-pinyin-line"
          data-testid={`printed-pinyin-${item.id}`}
          style={{
            width: `${colsFor(chars.length) * BOX_MM}mm`,
            top: `${HINT_SLOT_MM}mm`,
            height: `${PINYIN_LINE_MM}mm`,
            lineHeight: `${PINYIN_LINE_MM}mm`,
          }}
        >
          {printedPinyin}
        </p>
      )}
      <div className="notebook-square" />
    </div>
  );
}

/**
 * One square of the 抄寫 lattice: on a model square, the character inside it
 * in 自由香港楷書 (`.kai-char`, phase 16) and its pinyin in the band above; on
 * a practice square, the band and the square stay empty for the copy. The
 * pinyin fallback prints across the model row's bands.
 */
function CopyCellView({
  cell,
  item,
  line,
}: {
  cell: GridCell | null;
  item: NotebookItem | null;
  line: SheetLines | null;
}) {
  if (cell === null || item === null || line === null) {
    return <BlankCell withHint={false} />;
  }
  const chars = Array.from(item.text);
  const syllables = syllablesForLine(line.pinyin, chars.length);
  const fallback = cell.isModel && cell.isFirst && !syllables && line.pinyin.trim() !== "";

  return (
    <div className="notebook-cell">
      <p className="notebook-band">{cell.isModel ? syllables?.[cell.charIndex] ?? "" : ""}</p>
      {fallback && (
        <p
          className="notebook-pinyin-line"
          style={{
            width: `${colsFor(chars.length) * BOX_MM}mm`,
            top: 0,
            height: `${PINYIN_LINE_MM}mm`,
            lineHeight: `${PINYIN_LINE_MM}mm`,
          }}
        >
          {line.pinyin.trim()}
        </p>
      )}
      <div className="notebook-square">
        {cell.isModel && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="kai-char leading-none text-[#1e293b]" style={{ fontSize: "8.5mm" }}>
              {chars[cell.charIndex]}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── the editing strip (screen only) ───────────────────────────────── */

/**
 * The 生字詞's line on a 默寫 strip (the screen half of what phase 4 to 14
 * built into the block): the flag and the 生字詞 itself faint beside it, the
 * pinyin input and the hint input, each saved on blur, and the printed-form
 * note, which follows the saved hint as the paper does. The inputs never
 * print (a browser prints an input's raw value); the paper carries what
 * prints, and the strip is print-hidden.
 */
function RecallLineEditor({
  item,
  line,
  askedTexts,
  onPinyin,
  onHintSaved,
}: {
  item: NotebookItem;
  line: SheetLines;
  askedTexts: string[];
  onPinyin: (pinyin: string) => void;
  onHintSaved: (savedHint: string) => void;
}) {
  const pinyin = useSavedLine(line.pinyin, (value) =>
    savePinyin(item.id, value, onPinyin),
  );
  const hint = useSavedLine(
    line.savedHint,
    async (value) => {
      if (item.shengziId === null) {
        return { ok: false as const, reason: "not_found" as const };
      }
      const result = await updateShengziHint({ shengziId: item.shengziId, hint: value });
      if (result.ok) onHintSaved(result.hint);
      return result.ok ? { ok: true as const, saved: result.hint } : result;
    },
    (reason) =>
      reason === "hint_too_long"
        ? HINT_TOO_LONG_MESSAGE
        : reason === "not_found"
          ? SHENGZI_GONE_MESSAGE
          : SAVE_FAILED,
  );

  const printedPinyin = printedHint(pinyin.value, askedTexts);
  const paperHint = printedHint(hint.savedValue, askedTexts);
  const typedHint = printedHint(hint.value, askedTexts);
  const flag = isNotAReading(printedPinyin)
    ? "noReading"
    : needsHint(item.text, hint.value)
      ? "noHint"
      : isFullyHidden(typedHint)
        ? "allHidden"
        : null;

  return (
    <div className="flex w-44 flex-col gap-1 rounded-xl border border-[#e2e8f0] bg-white p-2">
      <div className="flex items-center justify-between gap-1">
        {flag ? (
          <span
            data-testid={`prompt-flag-${item.id}`}
            title={PROMPT_FLAGS[flag]}
            className={
              "whitespace-nowrap rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-4 " +
              (flag === "allHidden" ? FLAG_BLOCKED : FLAG_ATTENTION)
            }
          >
            {PROMPT_FLAG_SHORT[flag]}
          </span>
        ) : (
          <span />
        )}
        <span className="whitespace-nowrap text-[11px] leading-4 text-[#94a3b8]">{item.text}</span>
      </div>
      <input
        aria-label="生字詞拼音"
        value={pinyin.value}
        onChange={(event) => {
          pinyin.setValue(event.target.value);
          onPinyin(event.target.value);
        }}
        onBlur={pinyin.persist}
        className="w-full rounded-md border border-[#cbd5e1] px-2 py-1 text-center text-sm tracking-widest text-[#475569] focus:outline-none"
      />
      <SaveStatus {...pinyin} />
      {item.shengziId !== null && (
        <input
          aria-label="生字詞提示"
          value={hint.value}
          placeholder={Array.from(item.text).length >= 3 ? "提示（例如：學校）" : "提示"}
          onChange={(event) => hint.setValue(event.target.value)}
          onBlur={hint.persist}
          className="w-full rounded-md border border-[#cbd5e1] px-2 py-1 text-center text-sm font-semibold text-[#1e293b] placeholder:font-normal placeholder:text-[#cbd5e1] focus:outline-none"
        />
      )}
      {paperHint !== hint.savedValue.trim() && (
        <p className="text-[10px] text-[#64748b]">印出來會是：{paperHint}</p>
      )}
      <SaveStatus {...hint} />
    </div>
  );
}

/** A 抄寫 strip's line: the pinyin alone, saved on blur (phase 8's editing). */
function CopyLineEditor({
  item,
  line,
  onPinyin,
}: {
  item: NotebookItem;
  line: SheetLines;
  onPinyin: (pinyin: string) => void;
}) {
  const pinyin = useSavedLine(line.pinyin, (value) =>
    savePinyin(item.id, value, onPinyin),
  );
  return (
    <div className="flex w-44 flex-col gap-1 rounded-xl border border-[#e2e8f0] bg-white p-2">
      <div className="flex items-center justify-end gap-1">
        <span className="whitespace-nowrap text-[11px] leading-4 text-[#94a3b8]">{item.text}</span>
      </div>
      <input
        aria-label="生字詞拼音"
        value={pinyin.value}
        onChange={(event) => {
          pinyin.setValue(event.target.value);
          onPinyin(event.target.value);
        }}
        onBlur={pinyin.persist}
        className="w-full rounded-md border border-[#cbd5e1] px-2 py-1 text-center text-sm tracking-widest text-[#475569] focus:outline-none"
      />
      <SaveStatus {...pinyin} />
    </div>
  );
}

/** The pinyin line's save: the action stores the trimmed value (never converted — it is not Chinese text). */
async function savePinyin(itemId: string, value: string, onSaved?: (saved: string) => void) {
  const result = await updateSessionItemPinyin({ itemId, pinyin: value });
  const saved = value.trim();
  if (result.ok) onSaved?.(saved);
  return result.ok ? { ok: true as const, saved } : result;
}

/**
 * One editable line of a sheet block: the typed value, whether it still
 * differs from what is saved, and a save that runs when the field is left.
 * A failed or refused save keeps the typed value and says why. A save hands
 * back the text as stored — a hint typed in Simplified comes back
 * Traditional (phase 14, RULE-8) — and that text is what the field shows
 * (if it was not typed on since) and what the paper prints.
 */
function useSavedLine<R>(
  initial: string,
  save: (
    value: string,
  ) => Promise<{ ok: true; saved: string } | { ok: false; reason: R }>,
  messageFor: (reason: R) => string = () => SAVE_FAILED,
) {
  const [value, setValue] = useState(initial);
  const [savedValue, setSavedValue] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function persist() {
    if (value === savedValue) return;
    setError(null);
    const sent = value;
    startTransition(async () => {
      try {
        const result = await save(sent);
        if (result.ok) {
          const stored = result.saved;
          setSavedValue(stored);
          setValue((current) => (current === sent ? stored : current));
        } else if (result.reason === "unauthorized") {
          goToSignIn();
        } else {
          setError(messageFor(result.reason));
        }
      } catch {
        setError(SAVE_FAILED);
      }
    });
  }

  return {
    value,
    savedValue,
    unsaved: value !== savedValue,
    pending,
    error,
    setValue(next: string) {
      setValue(next);
      setError(null);
    },
    persist,
  };
}

/**
 * The save state under an editable line: a refusal first, then the fact that
 * what is typed is not saved until the field is left. Screen only.
 */
function SaveStatus({
  unsaved,
  pending,
  error,
}: {
  unsaved: boolean;
  pending: boolean;
  error: string | null;
}) {
  return (
    <>
      {error && (
        <span className="print-hidden block text-[10px] font-semibold text-[#b91c1c]">{error}</span>
      )}
      {unsaved && (
        <span className="print-hidden text-[10px] text-[#94a3b8]">
          {pending ? "儲存中…" : "未儲存——離開欄位即自動儲存"}
        </span>
      )}
    </>
  );
}
