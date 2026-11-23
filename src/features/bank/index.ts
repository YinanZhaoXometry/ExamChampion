/**
 * bank feature 的公共導出面（AD-11）：跨 feature / 路由層只准 import 本文件。
 * 導出：唯一寫入口 createQuestion（AD-9）、管理端標籤新增、題庫投票 setVote
 * （FR-35，epic-08）、查詢函數、revalidate 路徑常量。
 */
export {
  createQuestion,
  type CreateQuestionInput,
  type CreateQuestionResult,
} from "./actions/create-question";
export {
  addTag,
  type AddTagInput,
  type AddTagResult,
} from "./actions/add-tag";
export { setVote } from "./actions/set-vote";
export {
  type SetVoteInput,
  type SetVoteResult,
  type VoteValue,
} from "./vote";
export {
  removeQuestion,
  type RemoveQuestionResult,
} from "./actions/remove-question";
export {
  getQuestionForUser,
  getQuestionsByIds,
  listAdminQuestions,
  listBankQuestions,
  listTags,
  type AdminQuestionListItem,
  type BankQuestionDetail,
  type BankQuestionFilters,
  type BankQuestionListItem,
  type BankTagKind,
  type BankTagSummary,
  type QuestionRecord,
  type TagRecord,
} from "./queries";
export { revalidateKeys, type RevalidateKey } from "./revalidate-keys";
