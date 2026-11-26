import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { env } from "@/env";
import * as schema from "./schema";

// The single database client (math-champion convention): postgres.js over
// DATABASE_URL. Works against a local Postgres for dev and Neon in
// production — same driver, same SQL.
const client = postgres(env().DATABASE_URL, { max: 5 });

export const db = drizzle(client, { schema });
