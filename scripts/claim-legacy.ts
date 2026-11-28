import { and, eq, inArray, isNull, notInArray } from "drizzle-orm";

import { db } from "@/db";
import { user } from "@/features/auth/schema";
import { shengzi } from "@/features/list/schema";
import { printSessions } from "@/features/sheet/schema";

/**
 * The one-time claim (stage-2 PRD FR-15, phase 5 issue 05): every 生字詞 and
 * Sheet made before users existed — every row without a user — becomes the
 * named account's. Run once, after signing up, before anyone else does:
 *
 *     npm run claim:legacy -- you@example.com
 *
 * Safe in any order: a row without a user is invisible to every account, so
 * no other account can take it first. Rows that already belong to an account
 * are never moved. A second run moves nothing and says so. An email with no
 * account is refused and nothing changes.
 *
 * A 生字詞 whose text the account already has cannot move: the List keeps the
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
    const [account] = await tx
      .select({ id: user.id })
      .from(user)
      .where(eq(user.email, email))
      .limit(1);
    if (!account) {
      console.error(`No account for ${email}. Sign up first, then run this again.`);
      process.exit(1);
    }

    const ownTexts = tx
      .select({ text: shengzi.text })
      .from(shengzi)
      .where(eq(shengzi.userId, account.id));
    const moved = await tx
      .update(shengzi)
      .set({ userId: account.id })
      .where(and(isNull(shengzi.userId), notInArray(shengzi.text, ownTexts)))
      .returning({ text: shengzi.text });
    const skipped = await tx
      .select({ text: shengzi.text })
      .from(shengzi)
      .where(and(isNull(shengzi.userId), inArray(shengzi.text, ownTexts)));
    const movedSheets = await tx
      .update(printSessions)
      .set({ userId: account.id })
      .where(isNull(printSessions.userId))
      .returning({ id: printSessions.id });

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
      console.log("there was nothing to move: every row already belongs to an account");
    }
  });
  process.exit(0);
}

main();
