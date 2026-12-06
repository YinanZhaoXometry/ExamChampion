# Issue 08: verify

Status: done

- [x] `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build` in the
      worktree, each exit code read on its own — twice: before the review
      pass (208 tests) and after it (210); all four 0 both times
- [x] in a browser against the local database (headless Chrome over the
      DevTools protocol, port 3008; the demo account for 數學, the dev
      account for 語文):
      數學首頁 → 生成列印練習 (2 題; the card sits between the goal hero and
      為你推薦) → 訂正單 → a PDF of 2 A4 pages, Exam Champion and 家長批改 on
      each; the 學習本 detail pane (列印這一題 solid and full-width, 單題死磕
      the outlined link under it; the click makes a 1-題 session); the
      picker's 全選未掌握（2）; the home card's empty state (去題庫逛逛 →
      /math/bank);
      標回未會 (the confirm names the word; the row and its schedule clear);
      a 默寫 Sheet's 待複習 group, ticked by default, gone with 抄寫; a word
      due for review then marked — passed (level 1, the next in 7 days, the
      day it became 已會 kept) and failed (未會, cleared); a corrected pinyin
      kept on the next Sheet and on its paper
- [x] the review pass on the whole diff: three findings, all in marking,
      fixed (issue 06's notes) and walked again in the browser — a 已會 word
      left on a copy Sheet is no longer credited a review, a due one on a
      默寫 Sheet still is, a re-worded 生字詞 loses its corrected reading
- [x] 完成批改 fired twice at one Sheet at the same moment, straight at the
      server action: one run moved the word, the other answered
      `already_marked`, a third later did too; as another user `not_found`

Notes, 2026-12-06: the first walk clicked the first 「標回未會」 on the page
and set back a different word than intended, so its later steps ran with no
due word; a second pass did them (CONTRIBUTING §6). The home card's text and
action now sit side by side (the action went under the text at 1280px
before). Not seen in a browser: the card's 5／10／全部 select — the demo
Study Book has two unmastered questions, fewer than five; `pick.test.ts`
covers what it would pick. The local database was left as found (the demo
default 學習本 empty again, the dev words in a mix of states, one due).
