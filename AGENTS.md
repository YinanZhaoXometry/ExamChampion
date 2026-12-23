# AGENTS.md

Guidance for AI agents working in this repository.

## What this is

**Exam Champion** (slug `exam-champion`, renamed from `chinese-champion` on
2026-11-24): dedicated to learning across all Hong Kong primary school
subjects. Only 语文 (Chinese Language) was set up until 2026-11-30, when
數學 (Mathematics) came in (Phase 6, below).

That was the owner's whole statement of 2026-11-24. The product brief exists
since 2026-11-25
(`docs/brief-exam-champion/brief-exam-champion.md`) and the PRD for the
first stage since 2026-11-25
(`docs/prd-exam-champion/prd-exam-champion.md`, FR-1 to FR-7): its
requirements are the build contract, and its Open questions name what each
one blocks. Stage 1 is cut into three refined epics under
`docs/initiative-exam-champion-stage-1/` (initiative requirements R1-R7 →
epic Requirements), each with its UX spines beside its ticket, and all
three are built and merged as of 2026-11-27: the loop 字庫 (`/list`) →
列印 (`/print`) → 批改 (`/marking`) implements FR-1 to FR-7. Epics 2–3
(sheet-print, marking-loop) shipped in phases 2–3. The architecture spine
run stays declined (2026-11-26): don't infer more scope from the name.
Product vision is BMad's job and lands in `docs/`.

Stack, by decision of 2026-11-26 (math-champion's, reuse where it fits):
Next.js 16 App Router, TypeScript strict, Tailwind 4, drizzle-orm +
postgres.js on Postgres, vitest; phase 14 (2026-12-22) added `opencc-js` for
the Simplified-to-Traditional conversion, server side only. Dev runs against
a local Postgres@17 database `exam_champion`; production points the same
value at the owner's Neon project.

Stage 2 (「第二版」) was opened on 2026-11-27 on the owner's one-line order
("继续做第二版"): the recall kind of Sheet (凭记忆写; stage-1 PRD FR-6) and
multi-user login (stage-1 OQ-7). Its PRD is
`docs/prd-exam-champion-stage-2/prd-exam-champion-stage-2.md` (FR-8 to
FR-15, RULE-4 to RULE-6, OQ-8 to OQ-10: ids continue stage 1's, so one id
means one thing across both) and its initiative is
`docs/initiative-exam-champion-stage-2/` (epic-recall-sheet = phase 4,
epic-users = phase 5; Phase numbers keep counting across initiatives). The
owner answered none of the questions put on 2026-11-27, so every design call
in the stage-2 PRD is a coach default tagged `[ASSUMPTION: ...]` until the
owner's read: build from a tagged line, never cite it as the owner's decision.

Phase 4 (the recall kind of Sheet, 默寫) is built and merged on `main` as of
2026-11-27: 練習種類 on the picker, a hint kept on the 生字詞, three prompt
flags. Phase 5 (sign-in: one user per List) is built and merged on `main` as
of 2026-11-28: `/login`, a session on every screen and action, one List per
user, `pnpm claim:legacy <email>` for the owner's first run.

Phase 6 (2026-11-30) brings in the owner's earlier app **math-champion**
(`/Users/zhaoyinan/Projects/Personal/math-champion`): its `main` plus its
working tree as found, as one commit. The 數學 features — 題庫, 學習本,
practice and Traffic Lights, Print Sessions, Exam Goals, settings, the AI
agent and the Learning Transition engine — live in this repo under `/math/…`
and `/admin`; math-champion itself was not written to and is no longer read
from. The owner's decisions of 2026-11-30, verbatim: "要 Google 登录,不记
IP" and "现在都没有线上数据，但是如果math-champion的env写入了一些环境变量可以顺便移植过来".
So: Google sign-in beside email and password, no IP address or user agent
stored, no data migration, and the Google, R2 and AI keys in `.env.local`.
Coach defaults of the same day, open to the owner's veto: the 數學 screens sit
under `/math` so that `/print` stays 語文's; the Sheet's tables are `sheets`
and `sheet_items`; the app boots without the 數學 keys; a user's name is
Google's or the email address and the 題庫 never shows an address; "Math
Champion" stayed as written inside two 數學 screens (its home header, its
printed sheet) until stage 3 took it up.

Stage 3 (opened 2026-12-01) is the shell of the merged app: every signed-in
screen wears one header bar (its name, its own actions, a subject switch
語文｜數學, the user corner) over a subject nav row, the app is Exam Champion
in every tab title and on the 訂正單, and a missing or failed page answers in
Traditional Chinese. It was led by a UX run, not a PRD
(`docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/`,
whose S1-S11 are the initiative's R1-R11), on the owner's one word "开始".
It takes up the last of phase 6's defaults above: the two "Math Champion"
strings go. The landing stays `/list` (no door page) and no route changes.
Phase 7 (2026-12-01) built it and merged it to `main` the same day:
`.scratch/phase-7-app-shell/`. The page shell is `src/app/_components/`
(its pure model, which subject a path belongs to and which nav item a screen
marks, is unit-tested); `src/app/retired-values.test.ts` reads `src` for the
colors and the name the design retired. The inside of the 數學 screens still
has no spine: their Traffic Lights are told by color alone.

Phases 8–10 (2026-12-03, on the owner's orders of that day; all three merged
the same day) had no paragraph here until 2026-12-06. Phase 8: 我的年級
stored in `user_settings.grade` (its first home was a select in the 字庫
header, replaced by phase 10), the Sheet as one row per 生字詞 with one 14mm
田字格 per character and that character's pinyin above it, and 每字寫幾遍 1–5
on the picker (migration 0009); the owner's words are in
`.scratch/phase-8-vocab-grade-sheet-grid/…/spec.md`. Phase 9: the synapse
design system — its token set in `globals.css`, the shadcn subset in
`src/components/ui`, the `AppShell` sidebar in place of stage 3's header bar,
a login card that names the product, the landing at `/` — on the owner's pick
「照搬 synapse 体系」; its regression (the sidebar hid 數學 from every 語文
screen; the owner's report 「数学的功能没有了」) was fixed the same day
(`.scratch/bug-sidebar-subject-switch/`). Phase 10: the 字庫 has no grade
filter — it shows 我的年級's 生字詞 alone, and the grade is set in 設定
(`/math/settings`), on the owner's words 「另外关于字库我不需要一个按照年级筛选的东西，我只需要设置我是几年级的学生即可，然后就会展示我这个年级的生字，年级应该是在设置里设置的内容，作为用户信息」.

Phase 11 (2026-12-06) turns both halves to what the owner asked for in the
gap review of 2026-12-05, on their order 「完成上述的 Phase 11 的修复清单的 plan」. **數學 leads on paper**: asked 「數學这一半，你想要的主干是哪一条？」 they chose 「紙上为主」, the option described to them as: 跟語文一致：首頁和學習本以「生成列印練習」为主入口，孩子只写纸、家长批改；屏幕练习（單題死磕）降为可选. So `/math` leads with a 列印練習 card and the 學習本's detail pane
prints first; 單題死磕 stays as the screen option
(`docs/adr/0001-math-leads-on-paper.md`). **語文: 已會 is no longer the end**:
a known 生字詞 comes back on a 默寫 Sheet (the picker's 待複習 group), marking
moves it along — a pass to the next interval, a miss back to 未會 — and
標回未會 on the List sets one back by hand (four columns on `shengzi`,
migration 0010). On pinyin, asked 「学校中文是普教中还是粵教中，孩子读得懂汉语拼音吗？」, the owner said 「普教中，读得懂」: the 默寫 prompt stays as built
(stage-1 OQ-1 answered). The review itself, and these details of it, are the
coach's defaults of 2026-12-05 — stated to the owner before they ordered the
phase and not opposed, so open to their veto and never to be cited as their
decision: the schedule (3, 7, 14, 30 days, then 穩固), the labels 待複習 and
穩固, the group ticked by default, the pinyin correction saved to the 生字詞;
and on the 數學 card, 10 questions by default and `pickForPrint`'s order.
Tracker: `.scratch/phase-11-paper-first-review/`. Merged to `main` the same
day (`ddfb3ba`). The owner chose 「顺手上线」 for the finishing — migration
0010 on Neon, then a Vercel redeploy — and it was still to do at the day's
end: the Neon connection waits on a proxy rule only the owner can reactivate
(CONTRIBUTING §6), and the new code must not deploy before its migration.

Phase 12 (the owner's list of 2026-12-06, built and merged to `main` on
2026-12-07, `69afe5a`) is that list on the Sheet and on 批改, ordered as
written:
「列印练习纸的页面：默写功能 需要支持一键选择多个生
字，比如15个，这个数量可以设置并且记忆在用户的个人设置中。另外选中的字，预览
练习纸的时候每个字之间间隔太大，点击打印以后也是…另外这个打印预览内容和纸
张边缘之间没有任何margin」 and 「批改列表需要支持删除，批改里面的字现在一个
字一行太占位置，可以调整成多个字一行，但是需要方便鼠标点击。批改页面也需要
有个入口重新预览已经生成好的练习纸并重新打印。」 Tracker:
`.scratch/phase-12-sheet-pick-marking/` (two epics: the Sheet, 批改). **一鍵
選字**: one button on the picker ticks a saved count of 未會 生字詞 — the count
is the user's own, `user_settings.sheet_pick_count` (migration 0011), changed
on 設定 beside 年級. **The 默寫 Sheet packs**: `layoutRecall` runs the words
side by side and wraps them, rows to a page by height; the two-column grid
that stage 1 drew for the 抄寫 Sheet, which phase 4's 默寫 inherited and
phase 8's smaller block left spread over the page, is gone from 默寫. The
抄寫 Sheet keeps that grid and phase 8's block (the owner's pick of
2026-12-03); it gains the margin only.
**The page draws its own margin**: the preview page prints with an `@page`
of its own that says `margin: 0` and pads each page 14mm itself — a print
dialog set to no margins overrides whatever `@page` asks for, which is how
the Sheet reached the paper's edge; the 數學 sheets still print on the global
14mm. **批改**: the words are tiles several to a row, a wide button each; a
card of `/marking` offers 刪除 — the Sheet and its items go, the words keep
the states their marking gave — and both the card and the marking view's
header link to the Sheet's preview, where 列印 is. Coach defaults of the day,
open to the owner's veto and never to be cited as their decision: the gaps
(6mm between two words, 4mm between two rows, a 6mm slot for the hint above
every block); the count's default of 15 and its range 5–30; which words 一鍵
選字 takes (the List's order) and that it replaces the ticked 未會 words, on
a 抄寫 Sheet too; delete as a real delete behind a confirm; a card naming its
Sheet's first eight words. Production has none of it as of 2026-12-07: it
waits on the same proxy rule as phase 11, and migrations 0010 and 0011 have
to reach Neon before this code deploys.

Phase 13 (2026-12-22, the owner's request of that day, built and merged to
`main` the same day) is
查字, the character lookup: a 語文 screen with one input — type one or more
characters, tap 查詢 — and each Chinese character comes back in the order
typed as a model character, large and bold in a 田字格 in system Kai, to show
the child how it is written. The owner's words, verbatim: 「关于这个项目我希望
增加一个专门用于这个语文文字查询的前端。里面最好不要有太复杂的 UI 界面，
就是一个输入框：你可以输入一个或者多个文字，点击查询。它会依次查询，把查询
到的结果依次列在下面，用大字、方格里的粗体字显示。这个的目的是为了告诉孩
子这个字是怎么写的。」 **自動加入字庫**: a switch under the input, on by
default (their 「同时查询完以后我希望提供一个设置功能，可以默认将这个字加入
到我的语文生词本里」; `user_settings.lookup_auto_add`, migration 0012) — each
looked-up character the List lacks becomes a one-character 未會 生字詞 under 我的
年級; with it off the lookup adds nothing and one button under the results
adds the lookup's new characters. The route is `/lookup`, in the sidebar
after 字庫; stage-1 PRD RULE-1 (the child never looks at a screen) gains its
one exception here, and the PRD gained FR-16 and FR-17. Coach defaults of the
day, open to the owner's veto and never to be cited as their decision: that a
lookup displays and looks nothing up — no pinyin above the glyph, because
pinyin-pro reads a character on its own by frequency (了 liǎo, 乾 qián), no
meaning, no stroke order (the 2026-11-25 non-goals stand); the switch's place
(on 查字, not 設定) and its label; that a character typed twice shows once;
the cap of 50; that non-Chinese input is skipped and named in one line; that
a character which is only part of a longer 生字詞 (聰 of 聰明) still becomes a
生字詞 of its own; 小三 as the grade when 我的年級 names none. Tracker:
`.scratch/phase-13-lookup/`. Production has none of it: migration 0012 waits
with 0010 and 0011 for the Neon step (CONTRIBUTING §6), and this code must
not deploy before them.

Phase 14 (2026-12-22, the owner's request of that day, built and merged to
`main` the same day) makes the List Traditional. The owner's words, verbatim:
「现在有个问题是：我希望即使我查字的时候输入的是简体，但最终查询到的应该
是对应的繁体字。始终记住，我加入字库的永远都是繁体字，以及展示给用户的也
是繁体字」 **One converter** (`src/features/list/traditional.ts`,
`toTraditional`; OpenCC through `opencc-js`, server side only — its
dictionaries are about a megabyte, and a test walks every client component's
imports to keep it out of them): Simplified to the Hong Kong form, words read
as words (头发 → 頭髮, 发展 → 發展, 以后 → 以後). **Traditional is kept exactly
as typed**: a character that is Traditional only (媽, 長, 裡, 著) vouches for
the text it is in, which is then not converted — 衛生 stays 衛生, 長征 keeps
its 征 — unless a character that converts on its own was typed beside it
(爱媽 → 愛媽). It runs on every 語文 write path: 查字's input (converted whole,
then split, so 妈 and 媽 show one 媽), 新增生字詞, 批量貼上 (token by token),
編輯, and a hint from the 字庫 or from the preview; a duplicate is decided on
the Traditional text. Stage-1 PRD RULE-8 says it (FR-1, FR-10, FR-16 and
FR-17 noted). The browser walk found one leak and closed it: the preview's
paper printed a hint as typed, in Simplified, until the page was reloaded —
`updateShengziHint` now returns the hint as stored, and the field, the
printed-form note and the paper show that. Coach defaults of the day, open to
the owner's veto and never to be cited as their decision: the Hong Kong
standard forms for Simplified input (牀, 羣, 峯, 衞, 麪, 温; and 床單 → 牀單,
群眾 → 羣眾, 山峰 → 山峯 for a Traditional word with a character that also
converts on its own); a character that is both scripts' glyph is read as
Simplified (后 → 後, 里 → 裏, 云 → 雲, 几 → 幾, 于 → 於, 丑 → 醜); one of
several Traditional forms on its own takes OpenCC's choice (发 → 發, 干 →
幹); a short list is never rewritten, the characters Hong Kong writes as
themselves (岩准斗征涌划游杰朴涂范伙余凶虱雇霉郁辟占: 攀岩, 准許, 北斗, 長征,
東涌, 划船, 游泳, names) — one edit to `KEPT_AS_TYPED` changes it; and the
known limit that a Traditional word made only of characters that are also
Simplified, which OpenCC's phrases do not protect, is read as Simplified
(于先生 → 於先生). Not touched: what is already stored (a 生字詞 typed in
Simplified before this phase stays as it is), the pinyin, the 數學 題庫, and
the box the user is typing in, which shows what was typed until the text is
saved or looked up. Tracker: `.scratch/phase-14-traditional-only/`. No
migration; production waits on the same Neon step as phases 11–13.

Phase 15 (2026-12-22, the owner's request of that day, built and merged to
`main` the same day) makes every 語文 Sheet print as the 方格本. The owner's
words, verbatim: 「所有最终列印的纸应该是基于语文的方格本来的，即A4纸张的主体
部分被画上了语文本子的方格，如果有注音则注明在对应的方格的上方」. Both kinds
now render on one notebook lattice (phase 15, `layout.ts` rewritten): 13 田字格
to a row — the phase 8 14mm box, now contiguous with one 0.3mm line between
squares — and the body gridded to the bottom, the unused squares ruled and
blank; a character's pinyin prints in the band above its own square, and the
band is on every square, blank or filled — the ruling of a 拼音田字格本; on a
默寫 Sheet phase 12's 6mm hint slot sits above the band and the printed hint
(RULE-4's □) over the word's first square. A 抄寫 block (phase 8's model row
and 每字寫幾遍 rows) and a 默寫 word are kept whole, one blank square between
two, wrapping to the next band or square-row (`layoutCopyNotebook` /
`layoutRecallNotebook` / `gridCells`, pure and tested). The preview's editing
stays — pinyin on both kinds, the hint on 默寫, save on blur, the paper shows
the saved text (phase 14) — but moved into a screen-only strip above each
page: it cannot live inside the lattice. Stage 1's two-column pick for 抄寫
(2026-12-03) is superseded by this order, as are phase 12's word and row
gaps. Coach defaults of the day, open to the owner's veto and never to be
cited as their decision: the band on every square; the blank square between
two words; a 抄寫 page now holds sixteen two-character blocks at two
repetitions (was eight in two columns) and a 默寫 page forty; the hint area
kept on every 默寫 square; the strip's place above the page. Not touched:
the 數學 sheets (「语文的方格本」 names the 語文 notebook; they keep the
global `@page`), 查字's screen 田字格, 批改, the picker. No migration;
production waits on the same Neon step as phases 11–14.

Phase 16 (2026-12-23, the owner's request of that day, built and merged to
`main` the same day) sets the model character in 自由香港楷書 (Free HK Kai).
The owner's words, verbatim: 「开源 / 免费方向：自由香港楷书（Free HK Kai）」
and 「现在有些文字，它的展示和香港常用的字形表里面的要求不太一样，比如
说"赵"的"赵"字。你帮我把字体改一下，改成我上面说的这个支持香港字形的字
体」, with 查字's 趙 as the app drew it and the form they want. It answers
stage-1 PRD OQ-4 (deferred since 2026-11-25): the forms of 《常用字字形表》,
through the very font the stage-1 UX run had named as the swap. `.kai-char`
— 查字's 田字格 and the 抄寫 Sheet's model row — names `"Free HK Kai"` first
and the system Kai behind it. **The font**: 自由香港楷書 (4700字) V1.02
(2017-01-13, sha256 `b83308bf…`), CC BY 4.0, 4,819 Han characters and
nothing outside the Basic Plane — a character it lacks is drawn as before.
**How it ships**: `scripts/build-free-hk-kai.py` (`uv run`; fonttools,
brotli and skia-pathops pinned, so the build gives the same bytes) cuts it
into 304 WOFF2 slices under `public/fonts/free-hk-kai-v1.02/` — the Han
characters in code-point order, 16 to a slice — each one `@font-face` in
`font.css` with the `unicode-range` of exactly its code points, so a page
fetches only the slices its characters are in (about 9KB for one looked-up
character, about 200KB for a sixteen-word 抄寫 Sheet; the whole font would be
2.5MB). 228 glyphs have their overlapped contours merged, because the
browser's synthetic bold strokes an overlapped contour hollow (the font ships
one weight; 查字's bold stays, synthetic as it was over Kaiti TC). The folder
is served immutable, so it is a built set that never changes in place: a
rebuild that would change a file stops the script, and a new set is a new
folder. 列印 awaits `document.fonts.ready` (3s at most) before the dialog.
The credit CC BY 4.0 asks for — 字體：自由香港楷書（CC BY 4.0） — sits on 查字
and on a 抄寫 preview, screen only; the licensor's `LICENSE.txt` and a
`NOTICE.txt` sit beside the slices, and each slice's name table keeps the
copyright and says it was modified. Coach defaults of the day, open to the
owner's veto and never to be cited as their decision: that only the model
character changes (the UI text, the pinyin, the 默寫 prompts and the 數學
screens keep their fonts); the slices and their size; what is kept; the
fallback to the system Kai; the bold kept as synthetic; the credit's place
and wording; the immutable cache. Not touched: the 默寫 Sheet (it prints no
model character), 批改, the 數學 sheets. No migration; on production since
the same day's push (CI and the Vercel build both green; the font folder
answered on `https://exam-champion.vercel.app`).

**Production caught up and got a pipeline (2026-12-23).** The Vercel
project's git integration had been connected at some point, and the push of
2026-12-22 auto-deployed phases 11–15 while Neon still lacked migrations
0010–0012 — `/list` (and the other signed-in 語文 screens) answered with
missing-column errors (`column "known_at" does not exist` in the runtime
log), which the owner saw as a minified React #441. The fix went in as a
pipeline, on the owner's questions of that day (「…在 Vercel 部署的时候不能
跑吗？添加到流水线里面？」, 「如果 Vercel 不能跑，那我在 GitHub Actions 里面
还不能跑吗？」; `fix/migrate-on-deploy`, `fix/actions-migrations`): every
Vercel deployment runs `pnpm vercel-build` — `scripts/migrate-on-deploy.ts`
(the migrations folder, idempotent, `prepare: false` for the Neon pooler)
before `next build`, so a migration failure fails the build and the old
deployment keeps serving — and GitHub Actions
(`.github/workflows/ci.yml`, the repo's CI since that day) runs checks
(test, typecheck, lint) on every push and PR plus a `migrate` job on main
from the `DATABASE_URL` repo secret. The first `vercel-build` (2026-12-23
01:27 HKT) applied 0010–0012 to Neon itself — the Secret var is injected at
build time and is only hidden from the CLI, which is why the string could
not be read back during the diagnosis — and `/list` verified healthy with a
throwaway account (`agent-check@exam-champion.local`, deletable). The
Actions `migrate` job stays a skip-until-secret no-op; the Vercel leg alone
migrates. A push is now the whole release: migrations first, then code.
Still open from the 2026-12-04 setup: Deployment Protection, the Google
redirect URI, and the online pass.

Application code exists since Phase 1 (2026-11-27): see Commands below for
the stack and scripts, and docs/project-structure.md for the layout. The env
vars are in §State truth. Repo shape: single repo, single context. One
remote: `origin` = `https://github.com/YinanZhaoXometry/ExamChampion` (the repo renamed from lowercase `exam-champion` on GitHub, 2026-12-23; the local remote points there)
(since 2026-12-04; the repo is the owner's renamed `math-champion`, whose
old `main` is preserved as the branch `math-champion-main`).

## Repo layout

Annotated map (canonical):
[docs/project-structure.md](docs/project-structure.md). Update it in the same
commit that adds or moves a directory.

    AGENTS.md              ← this file: hard constraints and commands
    CONTRIBUTING.md        ← reading order, env setup, workflow, gotchas
    README.md              ← what it is and does, screenshots, the local-development quick start, pointers
    docs/                  ← all planning; also BMad's output folder
      agents/              ← per-repo config the engineering skills read
    .scratch/              ← the issue tracker: specs, epics, issues, committed
    .agents/skills/        ← 67 project skills, canonical copies (28 BMad + 39 Matt Pocock)
    .claude/skills/        ← relative symlinks into .agents/skills/
    _bmad/                 ← BMad runtime: config + scripts. Tooling, not docs

## Commands

Application commands (from `package.json`; install first with
`/opt/homebrew/bin/pnpm install`; the package manager is pinned by
`packageManager` in `package.json`):

    pnpm dev             # dev server (port 3000); the screen is /list. Open it as http://localhost:<port>:
                         # opened as 127.0.0.1 the pages never hydrate (CONTRIBUTING §6).
                         # Custom port: `pnpm dev -p 3006` or `PORT=3006 pnpm dev`.
    pnpm test            # vitest unit tests (each domain's pure seams)
    pnpm typecheck       # tsc --noEmit
    pnpm lint            # eslint
    pnpm db:generate --name <slug>   # drizzle-kit: generate migrations from src/db/schema.ts
                         # (--name gives the file its name; without it drizzle-kit invents one)
    pnpm db:migrate      # drizzle-kit: apply migrations (needs .env.local)
    pnpm migrate:deploy  # apply migrations on a Vercel build (the vercel-build script runs it before
                         # next build; idempotent, prepare:false for the Neon pooler; skipped with a
                         # warning when DATABASE_URL is absent at build time — a Vercel Secret is
                         # runtime-only, so the var must be a normal env var for deploys to migrate)
    pnpm seed:dev        # dev seed: one hardcoded 生字詞, idempotent
    pnpm seed:sheet recall  # dev seed: one copy Sheet with two items; with `recall`, a 默寫 Sheet
    pnpm seed:auth       # dev seed: one throwaway sign-in user, idempotent (needs BETTER_AUTH_SECRET)
    pnpm seed:demo       # 數學 demo data (from math-champion): an admin demo account (the address and
                         # password are in scripts/seed-demo.ts), four public questions, a Study Book,
                         # a goal and the attempts; idempotent
    pnpm claim:legacy <email>  # one-time claim: the rows without a user become <email>'s (the owner's first run)

    uv run scripts/build-free-hk-kai.py /path/to/Free-HK-Kai_4700-v1.02.ttf   # the model character's font slices (phase 16):
                         # rebuilds public/fonts/<set>/ from the official TTF (freehkfonts.opensource.hk/download/;
                         # its sha256 is checked) and writes nothing when the folder is as built. uv fetches the pinned
                         # libraries itself; never edit the folder by hand (§Hard rules)

    git worktree add ../exam-champion-phase-<N> -b phase/<N>-<slug>    # Phase worktree
    git worktree add ../exam-champion-fix-<slug> -b fix/<slug>         # bugfix worktree
    git worktree remove ../exam-champion-phase-<N> && git branch -d phase/<N>-<slug>   # after merge to main

    uv run _bmad/scripts/resolve_config.py --project-root . --key core.output_folder   # where BMad writes
    pnpm dlx skills list      # project skills and their sources

## Hard rules

The symptom and root cause behind each rule:
[CONTRIBUTING.md](CONTRIBUTING.md), section 6.

- **Node tools by absolute path in agent sessions**: `/opt/homebrew/bin/{node,npm,npx}`. Bare `node`, `npm`, and `npx` fail. Bare `pnpm` works (a standalone 10.9.0 at `~/Library/pnpm`), but this repo pins `pnpm@10.14.0` (`packageManager` in `package.json`) — call `/opt/homebrew/bin/pnpm` in agent sessions.
- **pnpm does not strip `--`**: `pnpm seed:sheet -- recall` receives `--` as its first argument and runs the copy seed. Write arguments directly after the script name: `pnpm seed:sheet recall`.
- **Anything under `_bmad/` runs with `uv run`**, never bare `python3`: the scripts need Python 3.11+ and `python3` here is 3.9.
- **Never `_bmad-output/`.** BMad writes to `docs/` (`core.output_folder` in `_bmad/config.toml`).
- **Commit on `main` before the first worktree.** With no commits, `git worktree add -b` creates an orphan branch.
- **Never build on the main checkout.** Every Phase and every bugfix runs in a standalone `git worktree`; remove the worktree and branch right after the merge into `main` is verified.
- **`.scratch/` is the issue tracker**: committed, never ignored. No GitHub Issues.
- **One pipeline per scope**: never run BMad's and the Matt Pocock skills over the same scope.
- **Update the directory map in the same commit** that adds or moves a directory.
- **The List is Traditional (phase 14; the owner, 2026-12-22: 「我加入字库的永远都是繁体字，以及展示给用户的也是繁体字」).** Every text that becomes a 生字詞's text or hint, and every character 查字 shows, goes through `toTraditional` (`src/features/list/traditional.ts`) before it is stored or shown — through the list's `entries.ts` or the lookup's `lookup.ts`, never by trusting what a client sends. The converter, those two files and `opencc-js` stay out of client components: the dictionaries are about a megabyte, and `traditional.test.ts` walks the imports and fails.
- **The model character is 自由香港楷書, and `public/fonts/` is built, never edited (phase 16; the owner, 2026-12-23: 「改成我上面说的这个支持香港字形的字体」).** `.kai-char` names `"Free HK Kai"` first. The slices, `font.css` and `NOTICE.txt` come from `scripts/build-free-hk-kai.py`, and a file under an existing `public/fonts/<set>/` is never changed in place: the folder is served immutable for a year, so a browser would keep the old bytes beside the new. A changed build is a new folder (`FOLDER` in the script, `MODEL_FONT_STYLESHEET` in `src/components/model-font.tsx`); the script stops on a differing file rather than overwrite it.

## Dev workflow

Process detail: [CONTRIBUTING.md](CONTRIBUTING.md). Tracker conventions:
[docs/agents/issue-tracker.md](docs/agents/issue-tracker.md).

> Store all BMAD outputs in `/docs`, never `_bmad-output/`. Track specs,
> epics, and issues locally under `.scratch/phase-<N>-<slug>/epic-<M>-<slug>/`
> (no GitHub Issues), restarting Epic numbering at 1 per Phase and
> parallelizing independent slices when architecture boundaries allow. Develop
> every Phase and every bugfix in a standalone `git worktree`, then remove the
> worktree and branch after merging to `main`.

BMad has one output folder (`core.output_folder` in `_bmad/config.toml`, set
to `{project-root}/docs`) and groups work by initiative. It writes
`docs/<initiative-folder>/…`, or loose folders in `docs/` when no initiative
is active, not separate `docs/product/`, `docs/design/`, `docs/architecture/`
trees.

Ownership: BMAD owns the product vision, UX, and architecture spine (in
`docs/`). The Matt Pocock skills own assumption stress-testing, specs,
vertical-slice issues, TDD, and review (in `.scratch/`).

## Agent skills

### Issue tracker

Local markdown under `.scratch/phase-<N>-<slug>/epic-<M>-<slug>/` (no GitHub Issues); status tracked inline. See [docs/agents/issue-tracker.md](docs/agents/issue-tracker.md).

### Triage labels

Default five roles (`needs-triage` / `needs-info` / `ready-for-agent` / `ready-for-human` / `wontfix`), written on the issue file's `Status:` line. See [docs/agents/triage-labels.md](docs/agents/triage-labels.md).

### Domain docs

Single-context, under `docs/`: `docs/GLOSSARY.md` and `docs/adr/`, created lazily. See [docs/agents/domain.md](docs/agents/domain.md).

## Architecture

No spine yet (the run was declined on 2026-11-26; it can be revisited). What
stands in for one: the PRD's Rules, the initiative's Constraints, the three
refined epics' Requirements, and epic 1's UX spines. If a spine is ever
written, it lands in `docs/` as decisions `AD-n`.

The 數學 features have a spine of their own, math-champion's: decisions
`AD-1`…`AD-12`, the PRD's FR-n and the spec's B-n that their code and
comments cite. It is archived as written, under `docs/math-champion/`
(`architecture/math-champion/architecture-math-champion.md`,
`product/prd-math-champion/`); it describes the standalone app, so its
routes (`/home`, `/book`, …) are the ones before phase 6 moved them under
`/math`.

## State truth

Two environment variables are required and twelve are optional, all read by
the one owner file `src/env.ts`
(zod-validated, server-only — never import it into a client component);
template in `.env.example`. `.gitignore` excludes `.env` and `.env.*`,
keeping only `.env.example`. Register each future variable here (key, owner
file, meaning) in the commit that first reads it. The optional twelve came
with the 數學 features (phase 6; `BETTER_AUTH_URL` excepted, phase 5): the
app boots without them, and the feature that needs one checks it where it
is used.

| Key | Required | Meaning |
| --- | --- | --- |
| `DATABASE_URL` | yes | The Postgres connection string (local Postgres@17 database `exam_champion` for dev; the owner's Neon project for production). Registered 2026-11-27. |
| `BETTER_AUTH_SECRET` | yes | Signs the sign-in session cookie (better-auth). Any long random string in dev — `openssl rand -base64 32` — and its own value in production. Registered 2026-11-27, phase 5 issue 01. |
| `BETTER_AUTH_URL` | no | The deployed origin (e.g. `https://…vercel.app`), for production. Unset in dev, where the library takes the origin from each request and warns about it once at start. Registered 2026-11-27, phase 5 issue 01. |
| `GOOGLE_CLIENT_ID` | no | Google sign-in, offered only when this and the next key are both set (`src/features/auth/index.ts`). The OAuth client comes from Google Cloud Console; its redirect URI is `<origin>/api/auth/callback/google`. Registered 2026-11-30, phase 6. |
| `GOOGLE_CLIENT_SECRET` | no | With the key above. Registered 2026-11-30, phase 6. |
| `R2_ACCOUNT_ID` | no | Cloudflare R2 (S3 API) for the images the 數學 agent reads (`src/lib/storage`, which refuses when a key is missing). Registered 2026-11-30, phase 6. |
| `R2_ACCESS_KEY_ID` | no | With `R2_ACCOUNT_ID`. Registered 2026-11-30, phase 6. |
| `R2_SECRET_ACCESS_KEY` | no | With `R2_ACCOUNT_ID`. Registered 2026-11-30, phase 6. |
| `R2_BUCKET` | no | The bucket's name. Registered 2026-11-30, phase 6. |
| `R2_PUBLIC_BASE_URL` | no | The bucket's own domain. Fixed once chosen: the URLs live inside the questions. Registered 2026-11-30, phase 6. |
| `AI_API_KEY` | no | BigModel GLM key for 識題提取 and 變式題 (`src/lib/ai`, which refuses when it is missing). Registered 2026-11-30, phase 6. |
| `AI_BASE_URL` | no | The OpenAI-compatible endpoint; defaults to `https://open.bigmodel.cn/api/paas/v4`. Registered 2026-11-30, phase 6. |
| `AI_VISION_MODEL` | no | Defaults to `glm-4.6v-flash`. Registered 2026-11-30, phase 6. |
| `AI_TEXT_MODEL` | no | Defaults to `glm-4.7-flash`. Registered 2026-11-30, phase 6. |
