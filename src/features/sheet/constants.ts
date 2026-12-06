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

/**
 * The paper a Sheet prints on (phase 12 issue 02; owner, 2026-12-06: the
 * printed Sheet had no margin to the paper's edge): A4 portrait, and the
 * margin each page draws itself. A print dialog set to no margins overrides
 * what @page asks for — which is how the edge was lost — so the preview page
 * prints with no page margin at all and pads its pages instead.
 */
export const PAGE_WIDTH_MM = 210;
export const PAGE_HEIGHT_MM = 297;
export const PAGE_MARGIN_MM = 14;

/**
 * The two lines above a 默寫 block's boxes (phase 12 issue 01): the hint's
 * slot — kept on every block, empty or not, so a row's pinyin lines up and a
 * hint typed on the preview has its place — and each box's pinyin.
 */
export const HINT_SLOT_MM = 6;
export const PINYIN_LINE_MM = 5;

/**
 * What separates two 生字詞 on a 默寫 Sheet (phase 12 issue 01; the owner,
 * 2026-12-06: the words stood too far apart): side by side, and row from row.
 * Within a 生字詞 the boxes keep BOX_GAP_MM.
 */
export const WORD_GAP_MM = 6;
export const ROW_GAP_MM = 4;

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

/**
 * The same flags as a 默寫 block now shows them (phase 12 issue 01): a
 * block is as wide as its characters — 14mm for one — so the badge reads a
 * few characters and keeps the sentence above as its title.
 */
export const PROMPT_FLAG_SHORT = {
  noReading: "未有拼音",
  noHint: "未有提示",
  allHidden: "提示全遮",
} as const;
