/**
 * goals 對外導出面（AD-11）：跨 feature 只允許 import 本檔案。
 * 客戶端組件請直接 import client-safe 葉模塊（actions / constants），
 * 本 barrel 會帶入 db（queries）。
 */
export { revalidateKeys } from "./keys";
export { getRecentGoal, listGoals, type ExamGoal } from "./queries";
export {
  createGoal,
  deleteGoal,
  setRecent,
  updateGoal,
  type GoalActionResult,
  type GoalFieldsInput,
} from "./actions";
export {
  RECO_LIMIT,
  ruleCandidates,
  type RecoCandidate,
  type RuleReco,
} from "./reco";
