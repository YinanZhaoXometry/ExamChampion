"use client";

import { useState, useTransition } from "react";

import { updateSessionItemPinyin } from "./actions";
import { kindLabel, type SheetKind } from "./constants";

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
