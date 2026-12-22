# Issue 01: 自動加入字庫 — the setting on `user_settings`, migration 0012

Status: done

- [x] `src/features/settings/schema.ts`: `lookup_auto_add` on
      `user_settings`, `boolean`, default true; migration 0012 (applied to
      the local database only — production waits with 0010 and 0011)
- [x] `src/features/settings/`: the default, the read (`UserSettings`),
      a writer of its own — nothing in 數學 reads it, so no transition;
      the transition's upsert leaves the column alone
- [x] `src/features/settings/index.ts`: the new names on the public face

Notes, 2026-12-22: `upsertUserSettingsInTx` names its three columns on
both the insert and the conflict, and the transitions engine reads only
`grade`, `masteryThreshold` and `lightsWindow` — so the new column takes
its default on a first upsert and is never overwritten after.
