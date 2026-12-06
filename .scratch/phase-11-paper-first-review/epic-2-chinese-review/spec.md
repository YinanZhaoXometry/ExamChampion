# Spec: 已會 is no longer the end (Phase 11, Epic 2)

The gap review of 2026-12-05 found that a 生字詞 marked 已會 could never
come back: `planSession` took not-known rows only, no action flipped a known
word back (delete and re-add was the only way), and a school 默書 result had
nowhere to land — while the brief's success criterion is marks not lost at
school on a 生字詞 marked known.

The owner's words on the pinyin premise, 2026-12-05, to the question
「学校中文是普教中还是粵教中，孩子读得懂汉语拼音吗？」: 「普教中，读得懂」.
默寫's prompt stays as built.

The review stage itself is the coach's default of 2026-12-05, stated to the
owner before they ordered the phase (已會的詞隔幾次再回頭默一遍；學校默錯了能
手動改回未會) and not opposed. [ASSUMPTION: the intervals, the labels and the
picker's default are the coach's, open to the owner's veto.]

## Decisions

- **The model:** four columns on `shengzi` — `knownAt`, `reviewLevel` (how
  many reviews it has passed since it last became 已會), `nextReviewAt`
  (null: nothing scheduled) and `pinyin` (the owner's corrected reading;
  empty: derive it). The state enum stays 未會／已會; 待複習 and 穩固 are
  derived for display.
- **The schedule** (`src/features/list/review.ts`): marked 已會 → a review
  is due in 3 days; each review passed → the next in 7, then 14, then 30
  days; the fourth pass → 穩固, nothing more is scheduled. A failed review →
  未會, and the count starts over.
- **Marking** (`completeMarking`): a tapped word → 未會, its review fields
  cleared, whatever the Sheet's kind. An untapped word that was 未會 → 已會,
  first review in 3 days. An untapped word that was 已會 → one review passed
  — only on a 默寫 Sheet and only when that review was due; otherwise the
  word is left as it is. (2026-12-06, issue 08's review pass: as first
  written here and built, an untapped 已會 word passed a review on any Sheet
  and at any time — a word on two open copy Sheets skipped its first 默寫
  check. A review is written from memory, once.)
- **The picker:** with 練習種類 = 默寫, a 「待複習」 group of due 已會 words
  sits above the grades, ticked by default; 抄寫 offers 未會 words only. The
  server enforces it in `planSession`: a 已會 word joins only a recall
  Sheet, and only when due.
- **By hand:** 標回未會 on a 已會 row of the 字庫 sets it back and clears
  the schedule.
- **The pinyin correction:** saved to the 生字詞 as well as to the Sheet
  item, the way the hint is, so the next Sheet carries it.
- **Rows from before this phase:** migration 0010 gives every 已會 word a
  first review three days after it was last marked.
- **Untouched:** the 狀態 pills (待複習 and 穩固 count as 已會 there), the
  hint, the printed Sheet, RULE-4.

## Rules this changes

- RULE-3 (stage-1 PRD), its last clause, now reads: it becomes not known
  when the owner marks it on a Sheet, or sets it back by hand from the List.
- A new rule, the coach's: a known 生字詞 returns for review on a 默寫
  Sheet; a passed review moves it to the next interval, a failed one makes
  it 未會.

## Testing

Seams: `review.ts` (the schedule and the display state), `marking.ts` (what
each tapped and untapped word becomes), `planSession` (which words a Sheet of
each kind may take). What they miss: the server actions' transactions and
the screens, which issue 08 checks in a browser.
