"use client";

import { useState, useTransition, type KeyboardEvent } from "react";

import { goToSignIn } from "@/features/auth/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ModelFontCredit } from "@/components/model-font";

import {
  addLookedUp,
  lookupChars,
  setLookupAutoAdd,
  type LookupSuccess,
} from "./actions";
import { LOOKUP_MESSAGES } from "./constants";

/** What the skipped line names at most; the rest is 等. */
const NAMED_SKIPPED = 5;

/**
 * 查字 (phase 13 issue 03; the owner, 2026-12-22: 「就是一个输入框：你可以
 * 输入一个或者多个文字，点击查询。它会依次查询，把查询到的结果依次列在下面」):
 * one input, 查詢, the switch 自動加入字庫 under them, and the results below
 * in the order typed. The results are client state until the next lookup;
 * each cell says whether the List has its character.
 */
export function LookupPanel({ autoAdd }: { autoAdd: boolean }) {
  const [text, setText] = useState("");
  const [autoAddOn, setAutoAddOn] = useState(autoAdd);
  const [result, setResult] = useState<LookupSuccess | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [save, setSave] = useState<"saving" | "failed" | null>(null);
  const [pending, startTransition] = useTransition();
  const [adding, startAdd] = useTransition();

  function query() {
    const asked = text;
    setMessage(null);
    startTransition(async () => {
      try {
        const answer = await lookupChars({ text: asked });
        if (!answer.ok) {
          if (answer.reason === "unauthorized") goToSignIn();
          else setMessage(LOOKUP_MESSAGES[answer.reason]);
          setResult(null);
          return;
        }
        setResult(answer);
      } catch {
        setMessage(LOOKUP_MESSAGES.failed);
      }
    });
  }

  /** Enter asks too — never the Enter that commits an IME candidate (keyCode 229 is how Safari reports it). */
  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter") return;
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    query();
  }

  /** The switch saves the moment it is flipped; a failed save puts it back and says so. */
  function flipAutoAdd(next: boolean) {
    const before = autoAddOn;
    setAutoAddOn(next);
    setSave("saving");
    startTransition(async () => {
      try {
        const answer = await setLookupAutoAdd({ enabled: next });
        if (!answer.ok) {
          if (answer.reason === "unauthorized") {
            goToSignIn();
            return;
          }
          setAutoAddOn(before);
          setSave("failed");
          return;
        }
        setSave(null);
      } catch {
        setAutoAddOn(before);
        setSave("failed");
      }
    });
  }

  /** The button with the switch off: file this lookup's new characters in. */
  function addMissing() {
    if (!result) return;
    const missing = result.chars
      .filter((item) => !item.inList && !item.added)
      .map((item) => item.char);
    setMessage(null);
    startAdd(async () => {
      try {
        const answer = await addLookedUp({ chars: missing });
        if (!answer.ok) {
          if (answer.reason === "unauthorized") goToSignIn();
          else setMessage(LOOKUP_MESSAGES.failed);
          return;
        }
        const added = new Set(answer.added);
        setResult({
          ...result,
          chars: result.chars.map((item) =>
            !item.inList && added.has(item.char) ? { ...item, added: true } : item,
          ),
        });
      } catch {
        setMessage(LOOKUP_MESSAGES.failed);
      }
    });
  }

  const missing = result
    ? result.chars.filter((item) => !item.inList && !item.added).length
    : 0;

  return (
    <div className="rounded-2xl border border-border-soft bg-white/85 p-4 shadow-soft sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder="輸入一個或幾個字，例如：媽 走 跑"
          aria-label="要查的字"
          autoFocus
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="search"
          className="h-14 flex-1 bg-white text-2xl"
        />
        <Button
          type="button"
          size="lg"
          onClick={query}
          disabled={pending}
          className="h-14 px-8 text-lg font-bold"
        >
          {pending ? "查詢中…" : "查詢"}
        </Button>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={autoAddOn}
            onChange={(event) => flipAutoAdd(event.target.checked)}
            className="h-4 w-4 accent-[hsl(var(--primary))]"
          />
          查過的字自動加入字庫
        </label>
        {save === "saving" && <span>儲存中…</span>}
        {save === "failed" && (
          <span role="alert" className="text-danger-ink">
            {LOOKUP_MESSAGES.saveFailed}
          </span>
        )}
      </div>

      {message && (
        <p role="alert" className="mt-4 text-sm text-danger-ink">
          {message}
        </p>
      )}
      <p className="sr-only" aria-live="polite">
        {result ? `顯示 ${result.chars.length} 個字` : ""}
      </p>

      {result && (
        <div className="mt-5 border-t border-border-soft pt-5">
          <ul
            aria-label="查詢結果"
            className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-4"
          >
            {result.chars.map(({ char, inList, added }, index) => (
              <li key={`${char}-${index}`} className="@container">
                <ModelCell char={char} />
                <p className="mt-1.5 text-center text-xs text-muted-foreground">
                  {added ? "已加入字庫" : inList ? "已在字庫" : ""}
                </p>
              </li>
            ))}
          </ul>
          {result.skipped.length > 0 && (
            <p className="mt-4 text-sm text-muted-foreground">
              {names(result.skipped)} 不是中文字，已略過
            </p>
          )}
          {!autoAddOn && missing > 0 && (
            <div className="mt-4">
              <Button
                type="button"
                variant="outline"
                onClick={addMissing}
                disabled={adding}
              >
                {adding ? "加入中…" : `把這 ${missing} 個字加入字庫`}
              </Button>
            </div>
          )}
        </div>
      )}

      {/* CC BY 4.0's credit for the font the model characters are set in
          (phase 16): the screen's last line, small and muted. */}
      <div className="mt-4">
        <ModelFontCredit />
      </div>
    </div>
  );
}

/** The skipped characters on one line: the first few, then 等. */
function names(skipped: string[]): string {
  return skipped.slice(0, NAMED_SKIPPED).join("、") + (skipped.length > NAMED_SKIPPED ? " 等" : "");
}

/**
 * The model character (the owner: 「用大字、方格里的粗体字显示」): a 田字格
 * as wide as its grid cell — the solid frame and the dashed cross of the
 * Sheet's box — with the character in the middle in 自由香港楷書 (`.kai-char`,
 * phase 16) at bold weight. The font ships one weight, so the bold is the
 * browser's synthetic one, as it was over Kaiti TC (phase 13 issue 03). The
 * size follows the cell (cqw), so the character is as large as the cell lets
 * it be on any screen.
 */
function ModelCell({ char }: { char: string }) {
  return (
    <div className="relative aspect-square w-full border-2 border-[#94a3b8] bg-white">
      <span
        aria-hidden="true"
        className="absolute bottom-0 left-1/2 top-0 w-px border-l border-dashed border-[#94a3b8]"
      />
      <span
        aria-hidden="true"
        className="absolute left-0 right-0 top-1/2 h-px border-t border-dashed border-[#94a3b8]"
      />
      <span className="kai-char absolute inset-0 flex items-center justify-center text-[68cqw] font-bold leading-none text-[#1e293b]">
        {char}
      </span>
    </div>
  );
}
