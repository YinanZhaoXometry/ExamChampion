/**
 * auth feature 的公共导出面（AD-11）：feature 间只经 index.ts 导出。
 * 暴露 user 表对象（供其他 feature 的 schema 声明外键引用）
 * 与用户信息只读查询（角色门禁复查、署名显示）。
 */
export { user } from "./schema";
export { getUserDisplayNames, getUserRole } from "./queries";
