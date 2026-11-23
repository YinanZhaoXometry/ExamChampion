/**
 * book feature 的公共導出面（AD-11）：跨 feature / 路由層只准 import 本文件。
 * 導出：收錄/移出/手錄動作（importManual 組合 bank.createQuestion 唯一寫入口，
 * AD-9）、默認本引導、查詢函數與 revalidate 路徑常量。
 * 紅綠燈/掌握數據一律由 practice 導出面推導（AD-8 / spec B5），本 feature
 * 只在其 queries.ts 內消費、對外只暴露組裝好的列表項。
 */
export {
  addToBook,
  createBook,
  getOrCreateDefaultBook,
  importManual,
  removeFromBook,
  type AddToBookInput,
  type AddToBookResult,
  type CreateBookInput,
  type CreateBookResult,
  type ImportManualInput,
  type ImportManualResult,
  type RemoveFromBookInput,
  type RemoveFromBookResult,
} from "./actions";
export {
  getBook,
  getBookQuestions,
  getDefaultBook,
  isInBook,
  listBooks,
  type BookQuestionListItem,
  type BookRecord,
} from "./queries";
export { DEFAULT_BOOK_NAME } from "./constants";
export { revalidateKeys } from "./revalidate-keys";
