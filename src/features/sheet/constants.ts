/**
 * The kind of Sheet (stage-2 PRD FR-8; glossary: kind), the one place the
 * codes and their labels are defined. DB codes are English (math-champion
 * convention); the labels are the Traditional Chinese UI strings.
 */
export const KINDS = [
  { code: "copy", label: "抄寫" },
  { code: "recall", label: "默寫" },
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

/** The two prompt flags of a 默寫 block (phase 4 issue 04; ux-recall-sheet). */
export const PROMPT_FLAGS = {
  noHint: "單字未有提示",
  blotted: "提示遮掉後沒有字",
} as const;
