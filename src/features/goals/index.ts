/**
 * goals 對外導出面（AD-11）：跨 feature / 路由層只允許 import 本檔案。
 * 客戶端組件請直接 import client-safe 葉模塊（actions / constants），
 * 本 barrel 會帶入 db（queries / reco）。
 */
export { revalidateKeys } from "./keys";
export {
  getRecentGoal,
  getRecommendations,
  listGoals,
  type ExamGoal,
  type RecommendationRow,
} from "./queries";
export {
  createGoal,
  deleteGoal,
  setRecent,
  updateGoal,
  type GoalActionResult,
  type GoalFieldsInput,
} from "./actions";
export {
  appendRecoEvents,
  recomputeKeys,
  recomputeRecommendations,
  ruleCandidates,
} from "./reco-service";
export {
  RECO_LIMIT,
  type RecoCandidate,
  type RecoEventKind,
  type RecoRecomputeOptions,
  type RecoSnapshotRow,
  type RuleReco,
} from "./reco";
