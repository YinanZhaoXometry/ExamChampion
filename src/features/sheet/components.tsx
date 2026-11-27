"use client";

import { useState, useTransition } from "react";

import { validateHint } from "@/features/list/entries";

import { updateSessionItemPinyin, updateShengziHint } from "./actions";
import { kindLabel, type SheetKind } from "./constants";
import { printedHint } from "./hint";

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

const HINT_TOO_LONG = "提示最多 20 個字";
const HINT_SAVE_FAILED = "儲存失敗，請再試一次";

/**
 * A 默寫 block (phase 4 issues 01 and 03; ux-recall-sheet Recall block): the
 * pinyin input, which prints its value as on a copy Sheet; the hint input,
 * screen only — a browser prints an input's raw value, which would put the
 * asked characters on paper (RULE-4); the printed-form note when the two
 * differ; and on paper the computed hint. Then four empty 田字格. The hint is
 * saved to the 生字詞 on blur, so every later Sheet carries it (FR-10).
 */
export function RecallBlock({
  itemId,
  initialPinyin,
  shengziId,
  initialHint,
  askedTexts,
}: {
  itemId: string;
  initialPinyin: string;
  /** Null when the 生字詞 is gone: nothing to save a hint to. */
  shengziId: string | null;
  initialHint: string;
  /** Every 生字詞 on the Sheet: a character among them prints as □ in a hint. */
  askedTexts: string[];
}) {
  const [hint, setHint] = useState(initialHint);
  const [savedHint, setSavedHint] = useState(initialHint);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const printed = printedHint(hint, askedTexts);
  const unsaved = hint !== savedHint;

  function save() {
    if (hint === savedHint) return;
    const checked = validateHint(hint);
    if (!checked.ok) {
      setError(HINT_TOO_LONG);
      return;
    }
    setError(null);
    startTransition(async () => {
      try {
        const result = await updateShengziHint({ shengziId: shengziId ?? "", hint });
        if (result.ok) {
          setSavedHint(hint);
        } else {
          setError(
            result.reason === "hint_too_long"
              ? HINT_TOO_LONG
              : "找不到這個生字詞，請回字庫看看",
          );
        }
      } catch {
        setError(HINT_SAVE_FAILED);
      }
    });
  }

  return (
    <div>
      <PinyinInput itemId={itemId} initialPinyin={initialPinyin} />
      {shengziId !== null ? (
        <input
          aria-label="生字詞提示"
          value={hint}
          placeholder="提示（例如：學校）"
          onChange={(event) => {
            setHint(event.target.value);
            setError(null);
          }}
          onBlur={save}
          className="print-hidden w-full border-none bg-transparent text-center text-sm font-semibold text-[#1e293b] placeholder:font-normal placeholder:text-[#cbd5e1] focus:outline-none"
        />
      ) : null}
      <p
        data-testid={`printed-hint-${itemId}`}
        className="print-only min-h-5 text-center text-sm font-semibold text-[#1e293b]"
      >
        {printed}
      </p>
      {hint.trim() !== "" && printed !== hint.trim() && (
        <p className="print-hidden text-center text-[10px] text-[#64748b]">
          印出來會是：{printed}
        </p>
      )}
      {unsaved && (
        <p className="print-hidden text-center text-[10px] text-[#94a3b8]">
          {pending ? "儲存中…" : "未儲存——離開欄位即自動儲存"}
        </p>
      )}
      {error && (
        <p className="print-hidden text-center text-[10px] font-semibold text-[#b91c1c]">
          {error}
        </p>
      )}
      <div className="mt-1 grid grid-cols-4 gap-1.5">
        <Tianzige />
        <Tianzige />
        <Tianzige />
        <Tianzige />
      </div>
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
 * The pinyin line of a sheet block (slice 04, FR-5): editable on the preview,
 * persisted to the session item on blur (the edit survives re-prints).
 * Prints as plain text via the input's value.
 */
export function PinyinInput({ itemId, initialPinyin }: { itemId: string; initialPinyin: string }) {
  const [value, setValue] = useState(initialPinyin);
  const [saved, setSaved] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function save(next: string) {
    setError(null);
    startTransition(async () => {
      try {
        await updateSessionItemPinyin({ itemId, pinyin: next });
        setSaved(true);
      } catch {
        setError("儲存失敗，請再試一次");
      }
    });
  }

  return (
    <p aria-live="polite" className="text-center">
      <input
        aria-label="生字詞拼音"
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          setSaved(false);
        }}
        onBlur={() => save(value)}
        className="w-full border-none bg-transparent text-center text-sm tracking-widest text-[#475569] focus:outline-none print:text-[#1e293b]"
      />
      {error && (
        <span className="print-hidden block text-[10px] font-semibold text-[#b91c1c]">{error}</span>
      )}
      {!saved && (
        <span className="print-hidden text-[10px] text-[#94a3b8]">
          {pending ? "儲存中…" : "未儲存——離開欄位即自動儲存"}
        </span>
      )}
    </p>
  );
}
