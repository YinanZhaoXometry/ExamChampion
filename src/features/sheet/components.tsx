"use client";

import { useState, useTransition } from "react";

import { goToSignIn } from "@/features/auth/client";
import {
  HINT_TOO_LONG_MESSAGE,
  SHENGZI_GONE_MESSAGE,
} from "@/features/list/constants";

import { updateSessionItemPinyin, updateShengziHint } from "./actions";
import { PROMPT_FLAGS, kindLabel, type SheetKind } from "./constants";
import { isFullyHidden, isNotAReading, needsHint, printedHint } from "./hint";

// The prompt flags' looks (ux-recall-sheet prompt-flag, prompt-flag-blocked):
// amber for a prompt to look at, red for one that prints nothing useful.
const FLAG_ATTENTION = "bg-[#fef3c7] text-[#92400e]";
const FLAG_BLOCKED = "bg-[#fef2f2] text-[#b91c1c]";

const SAVE_FAILED = "儲存失敗，請再試一次";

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

/**
 * 列印 (ux-sheet-print Print toolbar): opens the browser's own print dialog.
 * Nothing prints by itself — the owner presses it, flags or no flags.
 */
export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="shrink-0 rounded-xl bg-[#4f46e5] px-4 py-2 text-sm font-bold text-white hover:bg-[#4338ca]"
    >
      列印
    </button>
  );
}

/**
 * A 抄寫 block (ux-sheet-print Sheet block): the pinyin line, then a 田字格
 * row with the model 生字詞 in box one and three empty boxes to copy into.
 */
export function CopyBlock({
  itemId,
  text,
  initialPinyin,
}: {
  itemId: string;
  text: string;
  initialPinyin: string;
}) {
  return (
    <div>
      <PinyinInput itemId={itemId} initialPinyin={initialPinyin} />
      <GridRow model={text} />
    </div>
  );
}

/**
 * A 默寫 block (phase 4 issues 01 and 03 to 05; ux-recall-sheet Recall
 * block). On screen: the pinyin input and the hint input, each saved on
 * blur, and the printed-form note. On paper: the pinyin and the saved hint,
 * each in its printed form — every character a 生字詞 on the Sheet asks for
 * is □ (RULE-4) — then four empty 田字格. The inputs never print: a browser
 * prints an input's raw value, which would put those characters on paper.
 *
 * One flag and one label sit in the corners of the pinyin line, screen only,
 * so they never move the block: 未有拼音 when the pinyin line has no reading
 * to show, 單字未有提示 on a single character with no hint (FR-11),
 * 提示遮掉後沒有字 when the printed hint is all □ (RULE-4); and the 生字詞
 * itself in faint text so the user knows which prompt is which. No flag
 * blocks printing.
 */
export function RecallBlock({
  itemId,
  text,
  initialPinyin,
  shengziId,
  initialHint,
  askedTexts,
}: {
  itemId: string;
  text: string;
  initialPinyin: string;
  /** Null when the 生字詞 is gone: nothing to save a hint to. */
  shengziId: string | null;
  initialHint: string;
  /** Every 生字詞 on the Sheet: a character among them prints as □. */
  askedTexts: string[];
}) {
  const pinyin = useSavedLine(initialPinyin, (value) =>
    updateSessionItemPinyin({ itemId, pinyin: value }),
  );
  const hint = useSavedLine(initialHint, (value) =>
    shengziId === null
      ? Promise.resolve({ ok: false as const, reason: "not_found" as const })
      : updateShengziHint({ shengziId, hint: value }),
    (reason) =>
      reason === "hint_too_long"
        ? HINT_TOO_LONG_MESSAGE
        : reason === "not_found"
          ? SHENGZI_GONE_MESSAGE
          : SAVE_FAILED,
  );

  const printedPinyin = printedHint(pinyin.value, askedTexts);
  // The paper carries the hint as saved; the note and the flags follow the typing.
  const paperHint = printedHint(hint.savedValue, askedTexts);
  const typedHint = printedHint(hint.value, askedTexts);
  const flag = isNotAReading(printedPinyin)
    ? { text: PROMPT_FLAGS.noReading, className: FLAG_ATTENTION }
    : needsHint(text, hint.value)
      ? { text: PROMPT_FLAGS.noHint, className: FLAG_ATTENTION }
      : isFullyHidden(typedHint)
        ? { text: PROMPT_FLAGS.allHidden, className: FLAG_BLOCKED }
        : null;

  return (
    <div className="relative">
      <span className="print-hidden absolute right-0 top-0 text-xs text-[#94a3b8]">
        {text}
      </span>
      <p aria-live="polite" className="text-center">
        <input
          aria-label="生字詞拼音"
          value={pinyin.value}
          onChange={(event) => pinyin.setValue(event.target.value)}
          onBlur={pinyin.persist}
          className="print-hidden w-full border-none bg-transparent text-center text-sm tracking-widest text-[#475569] focus:outline-none"
        />
        <SaveStatus {...pinyin} />
      </p>
      <p
        data-testid={`printed-pinyin-${itemId}`}
        className="print-only text-center text-sm tracking-widest text-[#1e293b]"
      >
        {printedPinyin}
      </p>
      {shengziId !== null && (
        <input
          aria-label="生字詞提示"
          value={hint.value}
          placeholder="提示（例如：學校）"
          onChange={(event) => hint.setValue(event.target.value)}
          onBlur={hint.persist}
          className="print-hidden w-full border-none bg-transparent text-center text-sm font-semibold text-[#1e293b] placeholder:font-normal placeholder:text-[#cbd5e1] focus:outline-none"
        />
      )}
      {flag && (
        <span
          data-testid={`prompt-flag-${itemId}`}
          className={"print-hidden absolute left-0 top-0 rounded-full px-2 py-0.5 text-[10px] font-bold " + flag.className}
        >
          {flag.text}
        </span>
      )}
      <p
        data-testid={`printed-hint-${itemId}`}
        className="print-only min-h-5 text-center text-sm font-semibold text-[#1e293b]"
      >
        {paperHint}
      </p>
      {hint.value.trim() !== "" && typedHint !== hint.value.trim() && (
        <p className="print-hidden text-center text-[10px] text-[#64748b]">
          印出來會是：{typedHint}
        </p>
      )}
      <SaveStatus {...hint} />
      <GridRow />
    </div>
  );
}

/**
 * A 田字格 row (DESIGN.md, Sheet block): four boxes; with a model, the first
 * holds the 生字詞 to copy and the other three are empty.
 */
function GridRow({ model }: { model?: string }) {
  return (
    <div className="mt-1 grid grid-cols-4 gap-1.5">
      <Tianzige char={model} />
      <Tianzige />
      <Tianzige />
      <Tianzige />
    </div>
  );
}

/**
 * 田字格 — the practice grid box (DESIGN.md, Sheet block): a square with a
 * solid outer border and the dashed center cross; the model 生字詞 sits in
 * the box in system Kai when one is given.
 */
export function Tianzige({ char }: { char?: string }) {
  return (
    <div style={{ containerType: 'size' }} className="relative aspect-square w-full border-2 border-[#94a3b8]">
      <div className="absolute left-1/2 top-0 bottom-0 w-px border-l border-dashed border-[#94a3b8]" />
      <div className="absolute top-1/2 left-0 right-0 h-px border-t border-dashed border-[#94a3b8]" />
      {char && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={"kai-char leading-none text-[#1e293b] " + (char.length > 1 ? "kai-multi" : "kai-single")}>{char}</span>
        </div>
      )}
    </div>
  );
}

/**
 * One editable line of a sheet block: the typed value, whether it still
 * differs from what is saved, and a save that runs when the field is left.
 * A failed or refused save keeps the typed value and says why.
 */
function useSavedLine<R>(
  initial: string,
  save: (value: string) => Promise<{ ok: true } | { ok: false; reason: R }>,
  messageFor: (reason: R) => string = () => SAVE_FAILED,
) {
  const [value, setValue] = useState(initial);
  const [savedValue, setSavedValue] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function persist() {
    if (value === savedValue) return;
    setError(null);
    startTransition(async () => {
      try {
        const result = await save(value);
        if (result.ok) {
          setSavedValue(value);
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
 * what was typed is not saved until the field is left. Screen only.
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

/**
 * The pinyin line of a sheet block (stage-1 slice 04, FR-5): editable on the
 * preview, persisted to the session item on blur (the edit survives
 * re-prints). On a copy Sheet it prints as typed, through the input's value;
 * a recall Sheet hides the input and prints the line in its printed form.
 */
export function PinyinInput({ itemId, initialPinyin }: { itemId: string; initialPinyin: string }) {
  const line = useSavedLine(initialPinyin, (value) =>
    updateSessionItemPinyin({ itemId, pinyin: value }),
  );

  return (
    <p aria-live="polite" className="text-center">
      <input
        aria-label="生字詞拼音"
        value={line.value}
        onChange={(event) => line.setValue(event.target.value)}
        onBlur={line.persist}
        className="w-full border-none bg-transparent text-center text-sm tracking-widest text-[#475569] focus:outline-none print:text-[#1e293b]"
      />
      <SaveStatus unsaved={line.unsaved} pending={line.pending} error={line.error} />
    </p>
  );
}
