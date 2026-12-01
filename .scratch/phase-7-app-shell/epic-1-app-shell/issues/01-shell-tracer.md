# 01: Shell tracer — the page shell, worn by the 字庫

**What to build:** every signed-in screen gets one shell to render: a white bar with the screen's name, the screen's own actions, a two-pill subject switch (語文, 數學) and the user corner, over a row naming the screens of the subject on screen. A pure model behind it decides, from the path, which subject is on screen, which row shows and which item is current; the session read returns the account's name and role; the corner shows that name (Google's, else the email) and, for an admin, a quiet link to 題庫管理後台. The 字庫 is the first screen to wear it, so the thinnest path — model, shell, one screen — is proven before any other screen changes.

Spec: [spec.md](../spec.md) (Implementation Decisions: one page shell component; a pure model; the switch and the row are links; the corner shows a name) · UI: [EXPERIENCE.md](../../../../docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/EXPERIENCE.md) (Component Patterns, State Patterns, Responsive & Platform) and [DESIGN.md](../../../../docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/DESIGN.md) (Components) · IDs: R2, R3, R4 (on one screen), R8, R10.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] the shell's model is pure and tested: the subject of every route (the five 語文 screens, the seven 數學 screens, `/admin` → none, an unknown path → none); the child-to-parent mapping (a Sheet preview → 列印練習紙, a marking view → 批改, 練習 → 學習本, a 列印練習 detail → 列印練習); the two rows in order and labels
- [ ] the signed-in user the session read returns carries the name and the role; the corner's name is a pure function with tests: Google's name kept, an email shown as it is, 匿名 never
- [ ] signed in on /list: the bar shows 字庫, the two entry buttons, the switch with 語文 current, the name and 登出; the row reads 字庫 · 列印練習紙 · 批改 with 字庫 current
- [ ] one tap on 數學 opens /math; the browser's back returns to /list
- [ ] for an admin the corner shows 題庫管理後台 before 登出; for a user it does not
- [ ] a refused 登出 shows 儲存失敗，請再試一次 beside the button and stays signed in
- [ ] under 768px the bar is two rows and the row scrolls sideways
- [ ] typecheck, lint and the unit tests pass
