/**
 * print feature 的公共導出面（AD-11）：跨 feature / 路由層只准 import 本文件。
 * 導出：建會話/批改/完成三個 Server Action（markResult 內部調 practice
 * recordAttempt 唯一判分導出，AD-8 非複製邏輯）、會話查詢（userId 謂詞）、
 * revalidate 路徑常量。客戶端組件請直接 import 本 feature 的 components
 * 葉文件（同 book 約定，barrel 會帶入 db）。
 */
export {
  createSession,
  finishSession,
  markResult,
  type CreateSessionInput,
  type CreateSessionResult,
  type FinishSessionInput,
  type FinishSessionResult,
  type MarkResultInput,
  type MarkResultResult,
} from "./actions";
export {
  getSessionDetail,
  listSessions,
  type PrintSessionDetail,
  type PrintSessionDetailItem,
  type PrintSessionListItem,
  type PrintSessionStatus,
} from "./queries";
export { revalidateKeys } from "./revalidate-keys";
