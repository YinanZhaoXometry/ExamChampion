# Issue 04: the records and the verification

Status: done

- [x] test, typecheck, lint, `pnpm build` all exit 0
- [x] browser, local database: the lookup, the switch, the add, the List
      (issue 03's notes)
- [x] AGENTS.md (Phase 13), CONTRIBUTING.md (§3 table, §4, §6), the stage-1
      PRD (FR-16, FR-17, UJ-2, RULE-1's exception, the non-goal lines),
      `docs/GLOSSARY.md` (查字, 自動加入字庫), `docs/agents/issue-tracker.md`,
      `docs/project-structure.md` (the new directories in the same commit)

Notes, 2026-12-22: `pnpm test` 242 passed in 26 files (13 new, the lookup
seam; the shell model's 12 changed to name the fourth screen), typecheck
and lint clean, the build lists `/lookup` as a dynamic route. The walk's
driver sat in `/private/tmp/ec-p13/` (`drv.mjs`, `walk.mjs`, `probe.mjs`),
outside the repo. Production has none of it: migration 0012 waits with
0010 and 0011 for the Neon step, and this code must not deploy before
them.

Left as it was, and said to the owner: a one-character 生字詞 prints its
默寫 prompt from pinyin-pro's isolated reading (了 liǎo), which 自動加入
字庫 makes common — the owner's pinyin correction on the preview covers
it, as it did before.
