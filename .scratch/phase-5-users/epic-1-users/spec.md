Status: ready-for-agent

# Phase 5 · Epic 1 — Sign in: every user a List of their own (spec)

Sources: BMad epic
`docs/initiative-exam-champion-stage-2/tickets/epic-users/epic-users.md`
(R1 to R4, parent R5 to R8 → stage-2 PRD FR-12 to FR-15), its UX spines
`.../ux-users/DESIGN.md` and `EXPERIENCE.md` (status final — the UI
contract), the stage-2 PRD (RULE-5, RULE-6, Data and compliance, Non-goals),
and math-champion's sign-in setup, read only, as the pattern to reuse (the
PRD's decision to build on what math-champion has). Phase 4's recall Sheet,
hints and flags are the behaviour this phase must not set back.

The design calls of this spec are defaults, as in phase 4: the owner called
for the stage on 2026-11-27 and answered none of the questions put that day.
Each decision below that is not the PRD's or the epic's is a "grilling
default 2026-11-27", recorded here and in the issue that builds it.

## Problem Statement

Stage 1 and phase 4 assume one user. The List, every hint and every Sheet
belong to whoever opens the app: nothing asks who that is, and nothing keeps
one family's 生字詞 from another's. The owner wants other families to use it.

## Solution

A parent signs up with an email and a password and is signed in; the app
remembers them on that browser until they sign out. Every 生字詞, hint and
Sheet belongs to the user who made it, and a user sees only their own: the
same screen, with their own List and nobody else's. A signed-out visit to any
screen goes to sign in first and comes back afterwards. The owner's stage-1
List and Sheets become the owner's through one command, run once.

## User Stories

1. As a parent, I want to sign up with an email and a password, so that my family's List is mine alone. (R1)
2. As a user, I want to sign in with the same email and password, so that I come back to my List. (R1)
3. As a user, I want to sign out, so that nobody else on this browser sees my List. (R1)
4. As a user, I want a wrong email or password refused without saying which one was wrong, so that nobody can probe for accounts. (R1)
5. As a parent signing up with an email that is taken, I want to be told to sign in instead, so that I do not make a second account by mistake. (R1)
6. As a parent, I want sign-in and sign-up in one place with a clear switch, so that I do not hunt for the right page. (R1)
7. As a parent, I want to be told before anything is sent when an email is missing or a new password is under eight characters, so that I am not bounced by the server. (R1)
8. As a user, I want the app to remember me on this browser until I sign out, so that I do not sign in for every Sheet. (R1)
9. As a visitor, I want a signed-out visit to any screen to take me to sign in and then back to where I was going, so that a lost session costs one sign-in. (R2)
10. As a user, I want every action refused while I am signed out, so that nobody changes a List or a Sheet without an account. (R2)
11. As a user, I want my password stored only as a hash, so that a leaked database does not expose it. (RULE-6)
12. As a user, I want only my email, a password hash and a sign-in session kept about me, so that the app holds no more than it needs. (RULE-5)
13. As a user, I want to see only my own 生字詞, hints and Sheets, so that another family's words never appear on my screen. (R3)
14. As a user, I want another user's Sheet or 生字詞 address to read as not found, so that a copied link opens nothing of theirs. (R3)
15. As a user, I want the same 生字詞 allowed in two Lists, so that one family's 聰明 does not block another's. (R3)
16. As a user, I want marking, hints and pinyin edits to stay inside my own data, so that nothing I do changes another user's List. (R3)
17. As the owner, I want the List and Sheets I made before users existed to become mine once I sign up and claim them, so that stage 1's work is not lost. (R4)
18. As the owner, I want the rows that have no user yet to be invisible to everyone, so that nobody else can take them before I claim them. (R4)
19. As a user, I want the header to show who is signed in and a way out, so that I can tell whose List I am looking at. (R1)
20. As a user, I want everything in Traditional Chinese, the sign-in page included, so that it reads naturally. (RULE-2)
21. As the owner, I want no link on the sign-in page that promises an email the app cannot send, so that a forgotten password is not a dead end I only discover later. (OQ-9)
22. As a user, I want a recall Sheet, its hints and its flags to work exactly as before once I am signed in, so that this phase costs phase 4 nothing. (phase 4)
23. As the child, I want no account and no screen in any of this, so that RULE-1 holds. (RULE-1)

## Implementation Decisions

Each is a grilling default of 2026-11-27 unless it cites the PRD, the epic
or math-champion.

- **Auth library.** better-auth, the version math-champion pins, as
  math-champion has it: email and password, minimum eight characters, no
  email verification, no social provider. Its setup is copied in; math-champion
  itself is never modified (stage-1 PRD, Decisions; epic constraint).
- **A new `auth` feature domain.** It owns the library's four core tables
  (user, session, account, verification) in a schema of its own, aggregated
  into the db schema entry; the auth instance, server only; the browser
  client; and one server helper that reads the signed-in user from a request.
  Password hashes live in the account table and are never read by the app
  (RULE-6).
- **What a user's record holds.** The library requires a name: it is set to
  the email address, since nothing else is asked for. No image. The session's
  IP address and user agent are not kept: switched off where the library
  allows and blanked by its session hooks otherwise, so the record is the
  PRD's line and no more. If the library cannot be stopped from writing one
  of them, the issue that builds it records the deviation.
- **Environment.** Two variables join the env entry in the commit that first
  reads them: `BETTER_AUTH_SECRET`, required, which signs the session cookie;
  and `BETTER_AUTH_URL`, optional, the deployed origin. Dev gets a generated
  secret in `.env.local`. Both are registered in AGENTS.md §State truth.
- **HTTP entry.** One route handler serves `/api/auth/*` for the library. The
  proxy lets `/api/auth` through untouched.
- **Signing up and in.** The `/login` card is a client component that calls
  the library's browser client: `signUp.email` with the name set to the email
  — the user is signed in as soon as it succeeds — and `signIn.email`. The
  mode lives in the URL (`?mode=signup`), so a refresh or a shared link keeps
  it. Nothing is sent until the form's own checks pass.
- **What the card says.** Field checks: 請輸入電郵, 請輸入密碼, and on sign-up
  密碼至少 8 個字元. The library's refusals are mapped by error code: a wrong
  pair is 電郵或密碼不正確 and never names the field; an email already signed
  up is 這個電郵已註冊，請直接登入; a rate-limited sign-in is
  試太多次了，請稍後再試, and the library's own INVALID_EMAIL or
  PASSWORD_TOO_SHORT says what the form would have; anything else is
  儲存失敗，請再試一次. (The rate-limit and library-code lines were added
  after the review found the code mapping them, which is the better advice
  for each.)
- **Where sign-in lands.** On the `callbackURL` when it is a path inside the
  app, else `/list`. A `callbackURL` that is not a relative path (another
  site, a `//host` form) is ignored: the sign-in page must not become an open
  redirect.
- **Signing out.** 登出 in the header calls the library's `signOut` and goes
  to `/login`.
- **Reading the session.** One server helper, `requireUser()`, reads the
  signed-in user's id and email from the request headers through the library,
  or null. Every page and every server action calls it first. A page that
  reads a request is rendered per request, which also retires stage 1's
  prerender warning on `/print` and `/marking`.
- **Two guards, not one.** The proxy — Next 16's name for the middleware
  file — looks only for the session cookie on `/list`, `/print` and
  `/marking` and sends a cookie-less visit to `/login?callbackURL=…`. It is a
  convenience, not the boundary: the session read and an ownership check in
  each page and action are (FR-13, FR-14). A forged or expired cookie passes
  the proxy and is stopped at the page.
- **Ownership columns.** A 生字詞 and a Sheet each gain `user_id`, a reference
  to the user table. Every write sets it from the session; every read filters
  by it. The columns stay nullable at the database until the owner's claim
  has run — a migration cannot name a user who does not exist yet — and the
  application treats a row without a user as nobody's: invisible and
  unchangeable. A later migration tightens them once the claim has run.
- **生字詞 uniqueness moves to the user.** The unique index on the 生字詞's
  text becomes one on the user and the text: two users may each have 聰明.
  Every duplicate check — add one, paste a block, edit — runs inside the
  signed-in user's rows.
- **Marking matches by user and text.** A Sheet's item still finds its 生字詞
  by the snapshot text, as stage 1 built it, now within the Sheet's user.
  Found while designing this: a 生字詞 whose text is edited after it was
  printed leaves the Sheet's snapshot stale, and marking then misses it — a
  stage-1 defect that has nothing to do with users. It is recorded as a
  standalone bugfix and not fixed here.
- **An id that is not the user's reads as not found.** Every query by id
  carries the user: another user's Sheet or 生字詞 returns nothing. A screen
  then shows its usual not-found state, an action answers `not_found`, and no
  screen ever says that the thing belongs to someone else.
- **The header.** One shared header component — the screen's title and
  actions, the signed-in email, 登出 — replaces the headers each page copied
  for itself, so the user corner exists in one place.
- **The legacy claim.** A one-time command assigns every 生字詞 and Sheet
  without a user to the account with a given email, and reports the counts.
  It is safe in any order: rows without a user are invisible to every
  account, so no other account can take them first. The owner signs up, then
  runs it.
- **Rate limiting.** The library's built-in limit on sign-in and sign-up
  stays on, which slows password guessing. Nothing in the app's own actions
  is limited in this phase.
- **Seed.** The dev seed makes one throwaway account through the library's
  own sign-up, so the tracer can be seen signed in. It is named as a dev
  account and carries no 生字詞.
- **What does not change.** The recall Sheet, hints, flags, pinyin editing
  and the copy Sheet's print. This phase changes only who may see and change
  them.

## Testing Decisions

- **A good test** exercises a pure function through its public behavior with
  concrete inputs; it never reaches into how the function is written.
- **Seams.** Three pure functions in the auth domain: the form check (empty
  email, empty password, a sign-up password under eight; a sign-in password is
  only checked for being present), the error mapping (a wrong pair says
  neither which; a taken email; an unknown failure), and the callback path (a
  relative path is kept; another site, a `//host` form, or nothing gives
  `/list`). The list and sheet domains' seams stand unchanged, which is the
  proof that their rules did not move.
- **Prior art** — the list and sheet domains' tests: vitest, node, beside
  the feature.
- **Not suite-tested, verified end to end** — the library itself (sign-up,
  hashing, the cookie), the proxy, and the ownership SQL. In headless Chrome
  against the dev server, with two accounts: sign-up lands signed in on an
  empty List; a wrong pair is refused; a taken email is recognised; sign-out
  ends the session; a signed-out visit to each screen goes to `/login` and
  back; a second account sees none of the first's 生字詞 or Sheets, by screen
  and by typed address; an action with another user's id is refused; the
  owner's claim moves the owner-less rows to the owner and nothing else.
- **Seams not confirmed by the owner** (absent on 2026-11-27); recorded here
  as a grilling default.

## Out of Scope

- Sending email: no verification, no password reset by mail, no invitations
  (stage-2 PRD, Non-goals; OQ-9: the owner resets a forgotten password by
  hand).
- Social sign-in, child profiles under one user, a settings screen
  (stage-2 PRD, Non-goals).
- Restricting who may sign up (OQ-8: open until the owner says otherwise).
- The stale-snapshot defect in marking (a standalone bugfix).
- Production deployment (the initiative's open question).
- A NOT NULL constraint on the ownership columns (after the claim).

## Further Notes

- After this phase the owner's first run is two steps: sign up, then run the
  claim with their email. CONTRIBUTING says so beside the other commands.
- The PRD is revisited once a family other than the owner's has signed up:
  what that teaches settles OQ-8 and OQ-9 through an Update.
