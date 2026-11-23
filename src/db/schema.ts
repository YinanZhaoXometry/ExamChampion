/**
 * schema 聚合点（AD-3）：每张表定义在所属 feature 的 schema.ts，
 * 这里只做聚合导入 + re-export；drizzle-kit 迁移以本文件为入口。
 */
export * from "@/features/auth/schema";
export * from "@/features/bank/schema";
export * from "@/features/settings/schema";
export * from "@/features/goals/schema";
export * from "@/features/practice/schema";
export * from "@/features/book/schema";
export * from "@/features/agent/schema";
export * from "@/features/print/schema";
