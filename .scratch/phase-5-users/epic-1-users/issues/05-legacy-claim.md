# 05: Legacy claim — the stage-1 rows become the owner's

**What to build:** a one-time command, `npm run claim:legacy -- <email>`, that gives every 生字詞 and Sheet without a user to the account with that email and reports the counts. It is safe in any order: rows without a user are invisible to every account, so no other account can take them first. The owner signs up, then runs it, and finds the List and the printed Sheets of stage 1. An email that has no account is refused with a plain message. Running it again after a claim moves nothing and says so.

Spec: [spec.md](../spec.md) (Implementation Decisions: the legacy claim) · IDs: R4.

**Blocked by:** 04-ownership.

**Status:** ready-for-agent

- [x] with owner-less rows in the database and an account given, the command assigns every one of them to that account and prints how many 生字詞 and how many Sheets it moved
- [x] after the claim, that account's List shows the claimed 生字詞 with their states and hints, and /marking lists the claimed Sheets, which open and print as before
- [x] an email with no account is refused and nothing changes
- [x] a second run moves nothing and says that there was nothing to move
- [x] rows that already belong to an account are never moved
- [x] CONTRIBUTING names the command beside the other commands, with the two steps of the owner's first run

## Comments


- 2026-11-28, done by the agent session, run against the dev database. The command is `npm run claim:legacy -- <email>`, in a transaction. Verified: an unknown email is refused and nothing changes; a fresh account claimed all three owner-less 生字詞 in one run while every account kept its own (the same text now lived in four accounts in parallel); a second run moved nothing; rows that already belong to an account were never moved. One case the spec had not named, found by running it for real: a 生字詞 whose text the account already has cannot move — the List keeps the text unique within a user, and which of the two rows to keep is the owner's call. The command skips those, leaves them without a user (invisible until claimed) and names them for a hand merge. The dev database was left in the pre-claim state, so the owner's real first run starts from stage 1's rows.
