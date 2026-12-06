# Spec: the record (Phase 11, Epic 3)

Phase 11 was ordered on 2026-12-06 with 「完成上述的 Phase 11 的修复清单的
plan」, after the gap review of 2026-12-05. This epic writes what the two
epics before it changed into the repo's records, and runs the whole phase's
verification.

## Decisions

- **What is recorded as the owner's:** the two answers of 2026-12-05 (數學
  紙上为主; 普教中) and the order of 2026-12-06, each quoted where it is
  recorded. Everything the coach chose — the review intervals, the lead
  card's count, the labels — stays tagged as the coach's.
- **Where:** AGENTS.md §What this is (Phase 11, and the phase 8–10
  paragraphs that were never written); `docs/GLOSSARY.md`; the two stage
  PRDs' OQ lines; `docs/project-structure.md`; a first ADR under `docs/adr/`
  for 數學's main route; dated "superseded in phase 11" notes beside the UX
  spine sentences this phase contradicts.
- **Tracker hygiene:** the `.scratch` issue files of phases 1–5 and 7 still
  say `Status: ready-for-agent` though every one of them was built and
  merged; phase 3's epic.md says "Nothing started". Their status lines are
  corrected here, nothing else in them.
- **Finishing, by the owner's choice of 2026-12-06 (「顺手上线」):** merge to
  local `main`, apply migration 0010 to Neon, redeploy Vercel.

## Testing

None of its own: issue 08 runs the phase's gates — tests, typecheck, lint,
build, and the screens in a browser.
