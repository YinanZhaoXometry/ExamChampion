# Epic 1 — Sign in: every user a List of their own (phase-5-users)

Spec: [spec.md](spec.md) · BMad epic:
[epic-users.md](../../../docs/initiative-exam-champion-stage-2/tickets/epic-users/epic-users.md)
· UI contract:
[ux-users/DESIGN.md](../../../docs/initiative-exam-champion-stage-2/tickets/epic-users/ux-users/DESIGN.md)
and
[EXPERIENCE.md](../../../docs/initiative-exam-champion-stage-2/tickets/epic-users/ux-users/EXPERIENCE.md)

## Slices

| # | Slice | Delivers | Blocked by | Status | Parallelizable |
|---|---|---|---|---|---|
| 01 | auth-tracer | The library's tables and its route; email and password sign-up and sign-in proven over HTTP with a session cookie and a session read; `BETTER_AUTH_SECRET` registered | — | ✅ done | no |
| 02 | login-page | `/login` card: 登入 and 註冊 in one place, field checks, error wording, landing on the callback path or `/list` | 01 | ✅ done | no |
| 03 | guard-and-corner | Every screen and action reads the session first; the signed-out redirect with a safe callback; the shared header with the email and 登出 | 01 | ✅ done | no |
| 04 | ownership | A user on every 生字詞 and Sheet; every read and write scoped; the text unique within a user; another user's id reads as not found | 03 | ✅ done | no |
| 05 | legacy-claim | The one-time command that gives the owner-less rows to the owner's account | 04 | ✅ done | no |
| 06 | refactor-sweep | Cleanup only, waits on 01–05 | 01–05 | ✅ done | no |

## Status overview

All six issues are done (verified over HTTP, in headless Chrome and against the dev database); the code review runs before the merge to `main`. Built on `main` after phase 4 merged. The slices ran in order: 01 was the tracer bullet (library, tables, route, a session read), 02 and 03 each added one path through it, 04 and 05 carried the data, 06 cleaned up.
same schema, queries and actions. The slices run in order: 01 is the tracer
bullet (library, tables, route, a session read), 02 and 03 each add one path
through it, 04 and 05 carry the data.

## Done when (epic level, from the BMad epic)

- A second person signs up with an email and a password of at least eight
  characters and lands on an empty List.
- A signed-out visit to /list, /print, /print/[id], /marking or /marking/[id]
  lands on /login; signing in returns to the page asked for.
- The owner signs in and finds the List and the printed Sheets of stage 1.
- Signed in as one user, the id of another user's Sheet or 生字詞 reads as not
  found on every screen, and every server action refuses it.
- 登出 ends the session; no password is stored in plain text and none appears
  in a log.
