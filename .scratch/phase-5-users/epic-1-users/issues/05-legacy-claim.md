# 05: Legacy claim — the stage-1 rows become the owner's

**What to build:** a one-time command, `npm run claim:legacy -- <email>`, that gives every 生字詞 and Sheet without a user to the account with that email and reports the counts. It is safe in any order: rows without a user are invisible to every account, so no other account can take them first. The owner signs up, then runs it, and finds the List and the printed Sheets of stage 1. An email that has no account is refused with a plain message. Running it again after a claim moves nothing and says so.

Spec: [spec.md](../spec.md) (Implementation Decisions: the legacy claim) · IDs: R4.

**Blocked by:** 04-ownership.

**Status:** ready-for-agent

- [ ] with owner-less rows in the database and an account given, the command assigns every one of them to that account and prints how many 生字詞 and how many Sheets it moved
- [ ] after the claim, that account's List shows the claimed 生字詞 with their states and hints, and /marking lists the claimed Sheets, which open and print as before
- [ ] an email with no account is refused and nothing changes
- [ ] a second run moves nothing and says that there was nothing to move
- [ ] rows that already belong to an account are never moved
- [ ] CONTRIBUTING names the command beside the other commands, with the two steps of the owner's first run

## Comments
