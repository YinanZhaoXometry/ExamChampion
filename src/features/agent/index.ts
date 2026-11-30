/**
 * agent feature 的公共導出面（AD-11）：跨 feature / 路由層只准 import 本文件。
 * epic-06 切片：01 會話存儲 + presign 上傳 → 02 提取管線 + 確認卡 →
 * 03 文本問答流式 → 04 右欄接線。查詢全帶 userId 謂詞（spec B1）；
 * 提取候選瞬態不落庫，唯一寫入路徑是 book.importManual（AD-5 / AD-9）。
 */
export { getThread, type AgentMessageRecord } from "./queries";
export { appendThreadMessages, type NewAgentMessage } from "./messages";
export { uploadImage, type UploadImageResult } from "./upload";
export type { ChatMessageView } from "./use-agent-chat";
