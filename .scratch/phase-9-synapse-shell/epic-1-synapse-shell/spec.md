# Spec: synapse 界面改版 (Phase 9)

The owner's requests of 2026-12-03 and the recorded decisions:

1. The overall layout reads as messy; the login page has no product title.
2. A subject-wide navigation with levels is wanted (語文 | 數學, 數學 also
   distinguishing 奧數), with dedicated login/logout buttons.
3. Chosen route (AskUserQuestion, 2026-12-03): **照搬 synapse 体系** — copy
   its shadcn/ui component sources and its warm cream + coral gradient +
   glass visual system into this repo. Ant Design is not used. The login /
   logout flows and the landing page take synapse as their reference; the
   better-auth wiring is untouched.
4. The landing page lives at `/` (signed-in visitors are sent to `/list`).

## Implementation decisions

- Design tokens: synapse's light `:root` set, translated to Tailwind 4
  CSS-first via `@theme inline`; component-layer classes (`.glass-panel`,
  `.bg-gradient-hero`, `.shadow-brand`, `.eyebrow`, `.page-title`, `.pill`)
  copied into `globals.css`. One light theme only, as before. The retired
  palette/name test keeps policing (synapse's values are not in the banned
  set). The practice sheet's `@page A4` / `print-*` / `kai-char` CSS is kept
  verbatim.
- Components: the needed shadcn subset copied to `src/components/ui/`
  (button card input label dialog dropdown-menu popover select tooltip
  avatar badge separator sheet) plus `cn()` in `src/lib/utils.ts`; new deps
  only the radix primitives those files import + cva/clsx/tailwind-merge/
  lucide-react.
- Shell: `AppShell` replaces `AppHeader` with the same prop contract
  (title/user/wide + an actions slot) but wraps the page (a 264px glass
  sidebar on lg, a mobile top bar + Sheet drawer under it). Nav data moves
  into `shell-model.ts` as grouped items (語文 / 數學 / admin-only), each
  with a lucide icon; 奧數 links `/math/bank?topic=奧數`. The user corner
  becomes an avatar dropdown with the 專門 登出 button and the admin link.
  Pages keep fetching their own user (cacheComponents posture unchanged).
  The whole sidebar/top bar is `print-hidden` — paper keeps printing the
  Sheet alone.
- 奧數: the bank resolves `?topic=` by tag id first, then by tag name (a
  missing tag simply does not filter).
- Login: the card is reskinned on synapse's AuthShell posture — the product
  name **Exam Champion** and a one-line tagline at the top, serif display
  heading, glass card on the cream canvas. better-auth calls untouched.
- Landing: a self-contained `lp-`-namespaced dark page at `/` (synapse's
  landing posture, trimmed to header/hero/three-step loop/features/footer).

Out of scope: the 數學 screens' interiors (Traffic Lights color-only etc.),
multi-language, dark mode, the command palette.
