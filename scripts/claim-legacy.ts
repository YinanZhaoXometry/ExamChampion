import { and, eq, inArray, isNull, notInArray, sql } from "drizzle-orm";

import { db } from "@/db";
import { user } from "@/features/auth/schema";
import { shengzi } from "@/features/list/schema";
import { printSessions } from "@/features/sheet/schema";

/**
 * The one-time claim (stage-2 PRD FR-15, phase 5 issue 05): every 生字詞 and
 * Sheet made before users existed — every row without a user — becomes the
 * named user's. Run once, after signing up, before anyone else does:
 *
 *     npm run claim:legacy -- you@example.com
 *
 * Safe in any order: a row without a user is invisible to every user, so no
 * other user can take it first. Rows that already belong to a user are never
 * moved. A second run moves nothing and says so. An email with no user is
 * refused and nothing changes.
 *
 * A 生字詞 whose text the user already has cannot move: the List keeps the
 * text unique within a user, and which of the two to keep is the owner's
 * call, not a command's. Those stay without a user (invisible until claimed)
 * and are named here, to merge by hand — edit one row's text, or delete one.
 */
async function main() {
  const email = process.argv[2]?.trim();
  if (!email) {
    console.error("Usage: npm run claim:legacy -- <the email you signed up with>");
    process.exit(1);
  }

  await db.transaction(async (tx) => {
    const [userRow] = await tx
      .select({ id: user.id })
      .from(user)
      .where(eq(user.email, email))
      .limit(1);
    if (!userRow) {
      console.error(`No user ${email}. Sign up first, then run this again.`);
      process.exit(1);
    }

    const ownTexts = tx
      .select({ text: shengzi.text })
      .from(shengzi)
      .where(eq(shengzi.userId, userRow.id));
    const moved = await tx
      .update(shengzi)
      .set({ userId: userRow.id })
      .where(and(isNull(shengzi.userId), notInArray(shengzi.text, ownTexts)))
      .returning({ text: shengzi.text });
    const skipped = await tx
      .select({ text: shengzi.text })
      .from(shengzi)
      .where(and(isNull(shengzi.userId), inArray(shengzi.text, ownTexts)));
    const movedSheets = await tx
      .update(printSessions)
      .set({ userId: userRow.id })
      .where(isNull(printSessions.userId))
      .returning({ id: printSessions.id });
    // The claimed Sheets' items were made before the fix and carry no link:
    // find each one's 生字詞 once by the user and the snapshot text, as the
    // migration did for sessions that already had a user
    // (fix/marking-after-text-edit).
    await tx.execute(sql`update print_session_items set shengzi_id = s.id
      from shengzi s, print_sessions ps
      where print_session_items.session_id = ps.id
        and ps.user_id = ${userRow.id}
        and s.user_id = ${userRow.id}
        and s.text = print_session_items.text
        and print_session_items.shengzi_id is null`);

    console.log(
      `claimed ${moved.length} 生字詞 and ${movedSheets.length} Sheets for ${email}`,
    );
    if (skipped.length > 0) {
      console.log(
        `not claimed — you already have these ${skipped.length}, and which to keep is yours to decide (merge by hand: edit one row's text, or delete one):`,
      );
      for (const row of skipped) {
        console.log(`  ${row.text}`);
      }
    }
    if (moved.length === 0 && movedSheets.length === 0 && skipped.length === 0) {
      console.log("there was nothing to move: every row already belongs to a user");
    }
  });
  process.exit(0);
}

main();
