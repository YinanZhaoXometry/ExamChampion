# 04: 落地頁

**What to build:** `/` becomes a landing page (synapse's dark `lp-` posture,
self-contained namespaced CSS, trimmed): header (brand + 登入), hero, the
三步循環 (字庫 → 列印 → 批改), 語文/數學 feature blocks, footer. A signed-in
visitor is redirected to `/list`.

**Status:** done

- [x] `/` renders the landing signed-out; `/list` signed-in
- [x] the 登入 CTA reaches `/login`
- [x] typecheck and lint pass

- 2026-12-03, done by the agent session in the worktree. `/` renders the dark lp- landing signed-out (header/hero/三步/科目/footer visually checked) and redirects to /list signed-in.
