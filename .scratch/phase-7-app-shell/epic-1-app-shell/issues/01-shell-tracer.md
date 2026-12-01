# 01: Shell tracer — the page shell, worn by the 字庫

**What to build:** every signed-in screen gets one shell to render: a white bar with the screen's name, the screen's own actions, a two-pill subject switch (語文, 數學) and the user corner, over a row naming the screens of the subject on screen. A pure model behind it decides, from the path, which subject is on screen, which row shows and which item is current; the session read returns the account's name and role; the corner shows that name (Google's, else the email) and, for an admin, a quiet link to 題庫管理後台. The 字庫 is the first screen to wear it, so the thinnest path — model, shell, one screen — is proven before any other screen changes.

Spec: [spec.md](../spec.md) (Implementation Decisions: one page shell component; a pure model; the switch and the row are links; the corner shows a name) · UI: [EXPERIENCE.md](../../../../docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/EXPERIENCE.md) (Component Patterns, State Patterns, Responsive & Platform) and [DESIGN.md](../../../../docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/DESIGN.md) (Components) · IDs: R2, R3, R4 (on one screen), R8, R10.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [x] the shell's model is pure and tested: the subject of every route (the five 語文 screens, the seven 數學 screens, `/admin` → none, an unknown path → none); the child-to-parent mapping (a Sheet preview → 列印練習紙, a marking view → 批改, 練習 → 學習本, a 列印練習 detail → 列印練習); the two rows in order and labels
- [x] the signed-in user the session read returns carries the name and the role; the corner's name is a pure function with tests: Google's name kept, an email shown as it is, 匿名 never
- [x] signed in on /list: the bar shows 字庫, the two entry buttons, the switch with 語文 current, the name and 登出; the row reads 字庫 · 列印練習紙 · 批改 with 字庫 current
- [x] one tap on 數學 opens /math; the browser's back returns to /list
- [x] for an admin the corner shows 題庫管理後台 before 登出; for a user it does not
- [x] a refused 登出 shows 儲存失敗，請再試一次 beside the button and stays signed in
- [x] under 768px the bar is two rows and the row scrolls sideways
- [x] typecheck, lint and the unit tests pass

- 2026-12-01, done by the agent session in the worktree. The seam was built red → green: the model (10 tests) then the corner's name (3 tests), each failing before it existed. The shell is one CSS grid that lays both breakpoints out of a single DOM, so a screen's actions exist once (wide: name, actions, switch, corner over the row; under md: name and corner, then the switch beside the scrolling row, then the actions full-width on the page color). Checked on the dev server with a signed-in headless Chrome at 1280 and at 390: the 字庫 shows the bar and the row as mocked, the corner reads the address (an email user) and offers 題庫管理後台 to the admin account. Two things the phone taught, both fixed here: the corner squeezed by an admin's extra link wrapped 登出 vertically (the name now yields first; the link and the button never wrap), and an over-constrained `auto` grid track shrank the 語文 and 數學 pills to one character a line (CJK breaks anywhere; the pills are `whitespace-nowrap` and the scrolling row `min-w-0`). The shell's prop went from the address to the user, so the four other 語文 call sites changed by one line each; their headers are issue 02. The two header links of the 字庫 (✅ 批改, 🖨️ 列印) went with its shell: the row carries them. 160 unit tests, typecheck and lint pass.
