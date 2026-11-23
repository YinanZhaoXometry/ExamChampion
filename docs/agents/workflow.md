# Workflow

One owner, many AI agent sessions, building together — coordinated by
committed docs. Committed files on `main` are the ONLY coordination state:
worktrees, branch names, and agent memory are advisory layers, never
authority.

Mechanize over memorize: any rule a machine can check becomes a gate in
`npm run spec`; prose here is only for what code can't see.

## Stage → artifact → tool ownership (this repo's names)

| Stage | Artifact | Home | Played by |
|---|---|---|---|
| brief | `docs/product/brief-{name}/` | declared home | `bmad-product-brief` / owner |
| PRD | `prd-{slug}/prd-{slug}.md` | `_bmad-output/initiative-*/` | `bmad-prd` |
| UX | `docs/design/`（DESIGN.md + EXPERIENCE.md） | declared home | `bmad-ux`；交互基线 = `throwaway/prototype-ui-walkthrough` 原型 |
| architecture spine | `architecture-{slug}/architecture-{slug}.md` | `_bmad-output/initiative-*/` | `bmad-architecture` |
| grill/spec | `.scratch/phase-N/epic-NN-*/spec.md` | epic dir | owner session（路由 ladder 第 2 档） |
| tickets | `.scratch/phase-N/epic-NN-*/issues/NN-*.md` | epic dir | owner session |
| build | worktree 分支实现 | `../math-champion-p<N>-<NN>` | fresh implementer（agent） |
| ADR / glossary | `docs/adr/` · 根 `GLOSSARY.md` | declared home（懒创建） | `domain-modeling` |

Tool conventions: 规划工具一律 **infra-free**——产物直落 declared homes，memlog
等工具状态由手维护；唯一例外 `_bmad/`（BMad 脚本基建，owner 批准 2026-11-23）。
冲突规则见 `domain.md`：flag conflicts, never silently override。

## Routing ladder (pick by work size — never run the full chain mechanically)

| Work size | Path |
|---|---|
| Small change, one session | no planning — straight to build, code-review after |
| One clear feature, stable requirements | grill → spec → tickets → build |
| Feature with a UI/UX surface | design doc after the brief |
| Large or unstable requirements | PRD step between brief and UX |
| Project-level (~20+ sessions) | full planning chain + architecture spine |

One spec pipeline per feature — never two over the same artifact.

## Epic lifecycle

claim → route → grill → slice → worktree → build → gate&merge → distill

0. **Claim.** Quote the owner's problem verbatim in the epic doc. `git pull`,
   read the newest board, take the next free number. Create
   `.scratch/phase-<N>/epic-<NN>-<slug>/epic.md` (status line:
   `claimed <date>, worktree <dir>, branch <name>`) and commit + push to main
   in the SAME session — the claim IS the commit.
1. **Route** by the ladder above.
2. **Grill.** Read spine docs / ADRs / glossary for the area FIRST. Challenge
   assumptions into a numbered decision table (B1..Bn: value + rationale).
   Output: `spec.md` in the epic dir.
3. **Slice.** Vertical slices as a task graph: one file per ticket at
   `issues/NN-<slug>.md`, with `Blocked by:` edges, `Bound by:` decision IDs,
   and a checklist of verifiable outcomes. Frontier = open + unblocked +
   unclaimed, lowest number first. Never pre-file empty shells.
4. **Worktree.** Implementation always in a dedicated git worktree beside
   this checkout — never on the main checkout (reserved for the owner's
   manual testing and doc/board commits).
5. **Build through the frontier.** Fresh-context implementer per ticket (TDD;
   sparse context pointers — paths, not paraphrase). Contract ritual: when an
   interface contract changes, the committed contract artifact and its
   generated consumers land in the SAME change.
6. **Gate & merge.** `npm run spec` green → merge to main. Merge = delete the
   worktree and branch, local + remote, alive only for an owner-stated
   reason. Update ticket `Status: done <date> — <commits>`, epic doc, board
   row; commit to main.
7. **Distill.** Close every epic by paying lessons forward (homes below). An
   undistilled incident gets re-paid by a future session.

Default build shape (proven): one integration branch per spec; each ticket
gets its own worktree off it; a merger merges each finished ticket back; when
the frontier empties, code-review runs on the integration branch and fixes
land in one final fresh implementer; all ticket worktrees cleaned up at the
end.

## Worktree discipline

- Never implement on the main checkout.
- Branch naming: `epic/p<N>-<NN>-<slug>` / `p<N>-<NN>/t<NN>-<slug>`.
- Merge = delete: the worktree and branch die at merge unless the owner says
  keep.
- Parallel lanes override ports and service project names so they never
  collide with the owner's running stack.
- Each worktree bootstraps from zero; assume nothing is installed in it.

## Cross-session rules (parallel agents on one repo)

1. **A claim is a commit to main.** Opening a phase/epic, allocating numbers,
   landing specs or board rows ends with commit + push in the SAME session.
2. **Numbers come from the board, not branch names.** `git pull`, read the
   newest board table, THEN take a number. Branch names are labels, not
   claims.
3. **Precise-path adds on the shared main checkout.** `git add <exact paths>`
   — never `-A` or `.` — because the checkout is shared and a broad add
   publishes whatever uncommitted files other sessions left behind. Foreign
   uncommitted WIP: leave it (or stash → pull → pop the union back); never
   commit, delete, or overwrite it.

## Gates

`npm run spec` runs EVERY gate, EVERY stack, `set -eu`, nonzero on first
failure. CI (`.github/workflows/ci.yml`) runs the same recipe — same steps,
same order. A gate that exists locally but not in CI gets skipped under
pressure; a CI gate not runnable locally trains the team to push red; either
direction is a bug. The gate list lives in AGENTS.md (`## Commands`), the
`package.json` `spec` script chain, and CI — `gate-sync` enforces the lockstep.

As stacks land, add the anti-drift gates the repo can afford: contract
freshness (regenerate + `git diff --exit-code` — cheapest, highest value),
golden-vector fixtures (diff stamp-insensitively: strip advisory metadata
from BOTH sides), coverage floors (enforced in runner config — a red floor is
a red run), deterministic e2e (self-isolating, stub providers, harness always
restores what it mutated).

## Distillation homes (in order of preference)

1. **A gate** — if compliance is machine-checkable, write the check, not
   prose.
2. **AGENTS.md Gotchas** — dated repo facts: symptom → cause → rule.
3. **This file** — process lessons specific to this repo.
4. **The nz-dev-workflow skill** — universal process lessons, so every other
   onboarded repo inherits them too.
5. **Agent memory** — tool-specific lessons that belong to neither the repo
   nor the skill.

Dated provenance on every rule (`owner ruling <date>`, `incident <date>`).

## Standing owner rules

- **GitHub account** (owner ruling 2026-11-22): all pushes and `gh`
  operations run as `YinanZhaoXometry` — the owner's active github.com
  account.
