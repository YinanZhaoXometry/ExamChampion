# Issue 03: the screen — `/lookup`, 查字 in the sidebar, the 田字格 results

Status: done

- [x] `src/app/_components/shell-model.ts` (+ test, changed first): `/lookup`
      is 語文's; 查字 in the 語文 group after 字庫, with an icon the shell
      maps (`search`)
- [x] `src/proxy.ts`: `/lookup` is protected
- [x] `src/app/lookup/page.tsx`: the signed-in user's; reads the setting
- [x] `src/features/lookup/components.tsx`: one input and 查詢 (Enter asks
      too, but never the Enter that chooses an IME candidate), the switch
      under them, the results as large bold 田字格 in system Kai, in the
      order typed; the skipped named in one line; the add button with the
      setting off

Notes, 2026-12-22, walked in headless Chrome on `pnpm build` + `pnpm start`
(port 3013) for a fresh account (`p13@exam-champion.local`, grade P2):

- `/lookup`: h1 查字, the tab 查字 | Exam Champion, the sidebar's 語文 group
  字庫 / 查字 (marked) / 列印練習紙 / 批改, the switch on, the input focused.
- 媽走跑 with the switch on: three cells, each 已加入字庫;
  `shengzi` has 媽, 走, 跑 — p2, not_known.
- 走abc，你好: 走 (已在字庫), 你, 好 (已加入字庫), in that order, and one
  line 「a、b、c、， 不是中文字，已略過」.
- The switch off: `user_settings.lookup_auto_add` false, still false after
  a reload; 山水 then shows two cells with no state and the button 「把這 2
  個字加入字庫」, and nothing in `shengzi`; the button files both in and
  goes.
- Nothing Chinese: 「請輸入中文字」, the cells go. Fifty-one characters:
  「一次最多查 50 個字」.
- `/list` then reads 字庫 · 小二 and lists 媽, 山, 水, 你.
- At 390×844: two columns of 146px cells, no horizontal scroll.
- Signed out: `/lookup` lands on `/login?callbackURL=%2Flookup`; `/lookups`
  is 404.
- The IME guard: over the protocol, a composition set in the input and an
  Enter dispatched through it asked nothing; a plain Enter after the
  candidate was committed asked.

Found on the way: Chrome takes `Kaiti TC Regular` at every weight here —
the Bold and Black faces exist and are passed over — so the bold on the
glyphs is synthetic, which reads cleanly at 100px (CONTRIBUTING §6).
