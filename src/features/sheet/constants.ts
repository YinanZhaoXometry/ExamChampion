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
 * The two lines above a 默寫 square (phase 12 issue 01's slot and line,
 * phase 15): the hint's area — kept above every square of the kind, empty or
 * not, so the rows line up and a hint typed on the preview has its place —
 * and each square's pinyin band. The band is on every square of both kinds,
 * blank or filled: the ruling of a 拼音田字格本.
 */
export const HINT_SLOT_MM = 6;
export const PINYIN_LINE_MM = 5;

/**
 * The notebook lattice (phase 15; owner, 2026-12-22: 「所有最终列印的纸应该
 * 是基于语文的方格本来的，即A4纸张的主体部分被画上了语文本子的方格」): the
 * squares are contiguous, one line between neighbours, and the body fills
 * with them. 13 squares to a row (182mm); a square-row is the pinyin band
 * plus the square (19mm on a 抄寫 Sheet, the hint area above that on a 默寫
 * Sheet), and the page holds as many square-rows as its body fits.
 */
export const GRID_COLS = Math.floor((PAGE_WIDTH_MM - 2 * PAGE_MARGIN_MM) / BOX_MM);
export const COPY_ROWS = Math.floor(
  (PAGE_HEIGHT_MM - 2 * PAGE_MARGIN_MM) / (PINYIN_LINE_MM + BOX_MM),
);
export const RECALL_ROWS = Math.floor(
  (PAGE_HEIGHT_MM - 2 * PAGE_MARGIN_MM) / (HINT_SLOT_MM + PINYIN_LINE_MM + BOX_MM),
);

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
