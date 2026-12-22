# Issue 03: the walk with Simplified input, and the records

Status: done

Blocked by: 02

- [x] test, typecheck, lint, `pnpm build` all exit 0 (264 tests, 28 files);
      the client bundles: identical to the byte against a build of `6dc17ae`
      (122 files, 7,060,558 bytes) until issue 04, whose hook changed the
      preview's chunk by 393 bytes (7,060,951); no client chunk holds a
      dictionary string, the dictionaries sit in one server chunk
- [x] browser, local database, Simplified typed everywhere (a throwaway
      account, P3): 查字 (妈书头发后岩妈 → 媽 書 頭 髮 後 岩, 岩 kept, 妈
      once; 爱媽 → 愛 媽; 裡著長征 as typed; the box shows what was typed);
      新增生字詞 (聪明 + 妈妈的手 → 聰明, hint 媽媽的手; 聪明 and 聰明 both
      「這個生字詞已經在字庫裡」); 批量貼上 (8 typed → 新增 4 個，略過重複 4
      個: 書 頭髮 衞生 長征 東涌); 編輯 (頭髮 → 学校 → 學校; the hint 学生的学校
      → 學生的學校; 聪明 refused as a duplicate); the rows in `shengzi` and
      the hints carry no Simplified glyph; /list, /print, /marking and
      /lookup show none
- [x] a hint from the preview: 聪明的孩子 → stored 聪明的孩子 — and the
      paper still printed 聪: issue 04
- [x] AGENTS.md (a hard rule, the stack, Phase 14), CONTRIBUTING.md (§3
      table, §4, §6), the stage-1 PRD (RULE-8; FR-1, FR-10, FR-16, FR-17
      noted), `docs/GLOSSARY.md` (繁體), `docs/agents/issue-tracker.md`,
      `docs/project-structure.md`
