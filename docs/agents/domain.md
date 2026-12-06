# Domain Docs

How the engineering skills should consume this repo's domain documentation when exploring the codebase.

Layout: **single-context**: one glossary and one folder of decision records. This repo keeps both under `docs/`, not at the repo root. The glossary exists since 2026-11-27; the first decision record, `docs/adr/0001-math-leads-on-paper.md`, since 2026-12-06 (phase 11) — its shape is the one to copy: status, date, who decided, context, decision, consequences, with the coach's defaults named apart from the owner's words.

## Before exploring, read these

- **Glossary:** `docs/GLOSSARY.md`.
- **Decisions:** `docs/adr/`.
- **BMad planning documents:** whatever exists under `docs/`. The architecture spine (`architecture-<slug>/architecture-<slug>.md`, decisions `AD-n`) and tickets (requirements `R<n>`) are decision records too. Where BMad puts them: [CONTRIBUTING.md](../../CONTRIBUTING.md), section 3.

If any of these files don't exist, **proceed silently**. Don't flag their absence; don't suggest creating them upfront. The `/domain-modeling` skill (reached via `/grill-with-docs`) creates them lazily when terms or decisions actually get resolved. Its own default is a root `GLOSSARY.md`; when it runs, point it at the paths above.

## File structure

```text
/
└── docs/
    ├── GLOSSARY.md                ← term authority (created lazily)
    ├── adr/                       ← decision records, 0001-<slug>.md (created lazily)
    ├── agents/                    ← the config the engineering skills read
    ├── project-structure.md       ← directory map
    └── <BMad output>              ← initiative-<slug>/ with brief-<slug>/, prd-<slug>/,
                                      ux-<slug>/, architecture-<slug>/, tickets/
```

## Use the glossary's vocabulary

When your output names a domain concept (in an issue title, a refactor proposal, a hypothesis, a test name), use the term as defined in `docs/GLOSSARY.md`. Don't drift to synonyms the glossary explicitly avoids.

If the concept you need isn't in the glossary yet, that's a signal: either you're inventing language the project doesn't use (reconsider) or there's a real gap (note it for `/domain-modeling`).

## Flag ADR conflicts

If your output contradicts an existing ADR or a spine decision, surface it explicitly rather than silently overriding, citing the decision by its ID:

> _Contradicts AD-3 (<the decision>), but worth reopening because…_
