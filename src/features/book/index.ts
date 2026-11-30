/**
 * book feature 的公共導出面（AD-11）：跨 feature / 路由層只准 import 本文件。
 * 導出：新建空學習本 createBook、默認本引導與事務寫入器（供 transitions
 * `curateStudyBook` 單一入口編排）、查詢函數與 revalidate 路徑常量。
 */
export {
  createBook,
  type CreateBookInput,
  type CreateBookResult,
} from "./actions";
export {
  deleteBookItemInTx,
  getOrCreateDefaultBook,
  insertBookItemsInTx,
  resolveBookInTx,
} from "./writers";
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
