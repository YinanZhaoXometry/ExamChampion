import { asc } from "drizzle-orm";

import { db } from "@/db";
import { shengzi } from "./schema";

/**
 * Reads for the List screen. Order: school grade order, then oldest first —
 * stable enough for the scaffold slice; grouping by 年級 happens in the view
 * (slice 04).
 */
export function listShengzi() {
  return db.select().from(shengzi).orderBy(asc(shengzi.grade), asc(shengzi.createdAt));
}
