import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { env } from "@/env";
import * as schema from "./schema";

// 单一数据库客户端（AD-3）：Neon Postgres + postgres.js 驱动。
// feature 不直接 import postgres/drizzle 原语之外的东西，一律经本 client。
const client = postgres(env().DATABASE_URL, { max: 5 });

export const db = drizzle(client, { schema });

export type DbClient = typeof db;
export type DbTx = Parameters<Parameters<DbClient["transaction"]>[0]>[0];
export type DbExecutor = DbClient | DbTx;

