/**
 * The kind of Sheet (stage-2 PRD FR-8; glossary: kind), the one place the
 * codes, their labels and the one line under each on the 練習種類 switch are
 * defined (ux-recall-sheet), beside the prompt flags of a 默寫 block. DB
 * codes are English (math-champion convention); the labels are the
 * Traditional Chinese UI strings.
 */
export const KINDS = [
  { code: "copy", label: "抄寫", note: "有範字可照著寫" },
  { code: "recall", label: "默寫", note: "只有拼音和提示，憑記憶寫" },
] as const;

export type SheetKind = (typeof KINDS)[number]["code"];

export const KIND_CODES: readonly string[] = KINDS.map((kind) => kind.code);

/** The kind a Sheet is made as unless the user chooses otherwise. */
export const DEFAULT_KIND: SheetKind = "copy";

export function isSheetKind(value: unknown): value is SheetKind {
  return typeof value === "string" && KIND_CODES.includes(value);
}

export function kindLabel(kind: SheetKind): string {
  return KINDS.find((k) => k.code === kind)?.label ?? kind;
}

/** What a save that failed says, in the sheet domain's screens. */
export const SAVE_FAILED = "儲存失敗，請再試一次";

/**
 * 田字格 geometry (phase 8 issue 02; owner, 2026-12-03): a handwriting-sized
 * box, slightly generous — was a fluid ~21–22mm. Millimetres in the DOM, so
 * the screen preview is the physical size and the browser prints the same
 * box (A4 parity).
 */
export const BOX_MM = 14;

/** The gap between a row's boxes (mm), and between a block's rows. */
export const BOX_GAP_MM = 2;

/** 每字寫幾遍 (phase 8 issue 03; owner, 2026-12-03): practice rows per 生字詞 on a 抄寫 Sheet. A 默寫 Sheet always writes once. */
export const REPETITIONS = [1, 2, 3, 4, 5] as const;

export type Repetitions = (typeof REPETITIONS)[number];

/** The count a Sheet is made with unless the user chooses otherwise. */
export const DEFAULT_REPETITIONS: Repetitions = 2;

export function isRepetitions(value: unknown): value is Repetitions {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    (REPETITIONS as readonly number[]).includes(value)
  );
}

/** The three prompt flags of a 默寫 block (phase 4 issues 04 and 05; ux-recall-sheet). */
export const PROMPT_FLAGS = {
  noReading: "未有拼音，請加提示",
  noHint: "單字未有提示",
  allHidden: "提示遮掉後沒有字",
} as const;
