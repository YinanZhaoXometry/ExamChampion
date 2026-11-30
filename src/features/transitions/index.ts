/**
 * transitions 公共導出面（AD-11 頂層編排切片）：
 * - 路由殼（src/app/(user)/*）由此導入三個 Learning Transition Server Action
 *   並經 props 注入客戶端交互模組；
 * - 客戶端模組可安全 `import type` 本文件的契約類型（零數據庫打包洩漏）。
 */
export {
  curateStudyBook,
  recordAttempt,
  updateGuidance,
} from "./actions";

export type {
  AttemptInput,
  CurateStudyBookAction,
  CurateStudyBookInput,
  ExamGoalPatch,
  GuidanceOutcome,
  MotherQuestionDraft,
  PrintAttemptInput,
  PrintAttemptOutcome,
  RecordAttemptAction,
  ScreenAttemptInput,
  ScreenAttemptOutcome,
  SettingsPatch,
  StudyBookAddInput,
  StudyBookIntakeInput,
  StudyBookRemoveInput,
  TrafficLightResult,
  TransitionResult,
  UpdateGuidanceAction,
  UpdateGuidanceInput,
} from "./types";
