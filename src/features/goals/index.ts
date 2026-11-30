/**
 * goals 對外導出面（AD-11）：跨 feature / 路由層只允許 import 本檔案。
 * 目標變更屬 Learning Transition（影響推薦快照），統一經 `features/transitions`
 * 的 `updateGuidance` 調用本模塊事務寫入器。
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
  deleteExamGoalInTx,
  getEffectiveRecentGoalInTx,
  pinRecentExamGoalInTx,
  saveExamGoalInTx,
} from "./writers";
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
