/**
 * practice 對外導出面（AD-11）：跨 feature / 路由層只准 import 本文件。
 * 導出：掌握狀態機純函數核（AD-8 唯一狀態機）、唯一判分 mutation
 * recordAttempt、全量重算 recomputeMastery、紅綠燈窗口唯一推導
 * getRecentLights（spec B5）、查詢與 revalidate 路徑常量。
 * 客戶端組件請直接 import client-safe 葉模塊（actions/*.ts 本身可被
 * 客戶端 import 調用；mastery.ts 為純函數亦可直引）。
 */
export { revalidateKeys } from "./revalidate-keys";
export {
  computeNextMastery,
  recomputeMasteryFromAttempts,
  type AttemptLike,
  type MasteryResult,
  type MasteryState,
} from "./mastery";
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
  recordAttempt,
  type RecordAttemptInput,
  type RecordAttemptResult,
} from "./actions/record-attempt";
export {
  recomputeMastery,
  type RecomputeMasteryResult,
} from "./actions/recompute-mastery";
export {
  createVariant,
  type CreateVariantInput,
  type VariantActionResult,
} from "./actions/create-variant";
export {
  generateForQuestion,
  type GenerateForQuestionInput,
} from "./actions/generate-for-question";
