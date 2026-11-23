/**
 * auth feature 的公共导出面（AD-11）：feature 间只经 index.ts 导出。
 * 目前只暴露 user 表对象，供其他 feature 的 schema 声明外键引用
 * （如 bank.questions.uploaderId → user.id）。
 */
export { user } from "./schema";
