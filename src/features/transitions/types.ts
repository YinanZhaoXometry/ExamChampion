/**
 * Learning Transition 公共類型契約（純 TypeScript 類型，零運行時依賴，客戶端安全）。
 * 對應三個領域不變式入口：
 * 1) recordAttempt —— 作答軌跡（屏幕自報 + 列印練習逐題批改）
 * 2) updateGuidance —— 目標與引導校準（年級/消滅閾值/窗口 + 考試目標增刪改釘選）
 * 3) curateStudyBook —— 學習本集合變更（題庫/推薦導入 + 移出 + 手錄/識題確認入本）
 */

export type TransitionResult<T = void> =
  | (T extends void ? { ok: true } : { ok: true } & T)
  | { ok: false; error: string };

export type TrafficLightResult = "G" | "R";

/* -------------------------------------------------------------------------- */
/* 1. recordAttempt — Screen Attempt & Print Session Item Grading             */
/* -------------------------------------------------------------------------- */

export type ScreenAttemptInput = {
  questionId: string;
  variantId?: string | null;
  result: TrafficLightResult;
  sessionId?: undefined;
};

export type PrintAttemptInput = {
  sessionId: string;
  questionId: string;
  result: TrafficLightResult;
  variantId?: undefined;
};

export type AttemptInput = ScreenAttemptInput | PrintAttemptInput;

export type ScreenAttemptOutcome = {
  streak: number;
  mastered: boolean;
  justMastered: boolean;
  threshold: number;
};

export type PrintAttemptOutcome = ScreenAttemptOutcome & {
  sessionDone: boolean;
};

/* -------------------------------------------------------------------------- */
/* 2. updateGuidance — Settings Calibration & Exam Goal Lifecycle             */
/* -------------------------------------------------------------------------- */

export type SettingsPatch = {
  grade: string | null;
  masteryThreshold: number;
  lightsWindow: number;
};

export type ExamGoalPatch =
  | {
      op: "save";
      goalId?: string | null;
      name: string;
      date: string;
      goalTopics?: string[];
    }
  | { op: "delete"; goalId: string }
  | { op: "pinRecent"; goalId: string };

export type UpdateGuidanceInput =
  | { settings: SettingsPatch; goal?: ExamGoalPatch }
  | { settings?: SettingsPatch; goal: ExamGoalPatch };

export type GuidanceOutcome = {
  goalId: string | null;
};

/* -------------------------------------------------------------------------- */
/* 3. curateStudyBook — Add / Remove / Manual & Question Extraction Intake    */
/* -------------------------------------------------------------------------- */

export type MotherQuestionDraft = {
  title: string;
  bodyMd: string;
  answerMd: string;
  analysisMd?: string;
  tagIds?: string[];
  share?: "private" | "public";
};

export type StudyBookAddInput = {
  op: "add";
  bookId?: string;
  questionIds: string[];
  fromRecommendation?: boolean;
};

export type StudyBookRemoveInput = {
  op: "remove";
  bookId?: string;
  questionId: string;
};

export type StudyBookIntakeInput = {
  op: "intake";
  bookId?: string;
  draft: MotherQuestionDraft;
  /**
   * 省略（undefined）表示手動錄入母題；
   * 傳入圖片對象鍵陣列（0..8 個 u/<userId>/...）表示識題提取人工確認收錄，
   * 同事務落庫母題、學習本引用與聊天會話留痕，並服務端裁定 origin='ai'。
   */
  extractionImageKeys?: string[];
};

export type CurateStudyBookInput =
  | StudyBookAddInput
  | StudyBookRemoveInput
  | StudyBookIntakeInput;

/* -------------------------------------------------------------------------- */
/* Callable Server Action Signatures (for RSC -> Client UI Props)             */
/* -------------------------------------------------------------------------- */

export type RecordAttemptAction = {
  (input: ScreenAttemptInput): Promise<TransitionResult<ScreenAttemptOutcome>>;
  (input: PrintAttemptInput): Promise<TransitionResult<PrintAttemptOutcome>>;
  (
    input: AttemptInput,
  ): Promise<TransitionResult<ScreenAttemptOutcome | PrintAttemptOutcome>>;
};

export type UpdateGuidanceAction = (
  input: UpdateGuidanceInput,
) => Promise<TransitionResult<GuidanceOutcome>>;

export type CurateStudyBookAction = {
  (
    input: StudyBookAddInput,
  ): Promise<TransitionResult<{ bookId: string; added: number }>>;
  (
    input: StudyBookRemoveInput,
  ): Promise<TransitionResult<{ bookId: string; removed: boolean }>>;
  (
    input: StudyBookIntakeInput,
  ): Promise<TransitionResult<{ bookId: string; questionId: string }>>;
  (
    input: CurateStudyBookInput,
  ): Promise<
    TransitionResult<
      | { bookId: string; added: number }
      | { bookId: string; removed: boolean }
      | { bookId: string; questionId: string }
    >
  >;
};
