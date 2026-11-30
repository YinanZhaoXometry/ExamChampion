import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { env } from "@/env";
import * as schema from "./schema";

// The single database client (math-champion convention): postgres.js over
// DATABASE_URL. Works against a local Postgres for dev and Neon in
// production — same driver, same SQL.
const client = postgres(env().DATABASE_URL, { max: 5 });

export const db = drizzle(client, { schema });

// What a query runs on: the client, or the transaction a writer opened
// (came with math-champion, phase 6).
export type DbClient = typeof db;
export type DbTx = Parameters<Parameters<DbClient["transaction"]>[0]>[0];
export type DbExecutor = DbClient | DbTx;
