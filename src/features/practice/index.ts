/**
 * practice 對外導出面（AD-11）：跨 feature / 路由層只准 import 本文件。
 * 導出：掌握狀態機純函數核（AD-8 唯一狀態機）、事務化作答與全量重放寫入器
 * （供 transitions 單一入口編排）、變式生成與查詢、紅綠燈窗口唯一推導
 * getRecentLights、revalidate 路徑常量。
 */
export { revalidateKeys } from "./revalidate-keys";
export {
  computeNextMastery,
  recomputeMasteryFromAttempts,
  type AttemptLike,
  type MasteryResult,
  type MasteryState,
} from "./mastery";
export { recordAttemptInTx, replayMasteryInTx } from "./writers";
export {
  buildGenerationPrompt,
  buildSelfCheckPrompt,
  generateVariant,
  selfCheckSchema,
  variantRequestSchema,
  variantSchema,
  type GeneratedVariant,
  type GenerationQuestion,
  type GenerateVariantOptions,
  type VariantStrategy,
} from "./generation";
export {
  getMastery,
  getRecentLights,
  listVariantsForQuestion,
  type Light,
  type QuestionMasteryRecord,
  type QuestionVariantRecord,
  type RecentLights,
} from "./queries";
export {
  createVariant,
  type CreateVariantInput,
  type VariantActionResult,
} from "./actions/create-variant";
export {
  generateForQuestion,
  type GenerateForQuestionInput,
} from "./actions/generate-for-question";
