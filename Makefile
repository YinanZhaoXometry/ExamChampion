# Orchestrator. `make spec` = every gate, every stack, in CI-mirrored order.
# The gate sequence lives in three places — GATES here, the AGENTS.md
# `## Commands` gate list, and .github/workflows/ci.yml (which runs `make
# spec`). Change all three in one commit; the gate-sync gate enforces it.

SHELL := /bin/bash
GATES = gate-sync lint typecheck

.PHONY: spec $(GATES)

spec: ## run every gate, nonzero on first failure
	@set -eu; \
	for g in $(GATES); do \
	  echo "== gate: $$g =="; \
	  $(MAKE) --no-print-directory $$g; \
	done; \
	echo "spec: all gates green"

gate-sync: ## AGENTS.md ⇄ Makefile ⇄ CI gate-list lockstep
	@scripts/check-gate-sync.sh

lint: ## eslint（Next.js 16 flat config）
	@npm run lint --silent

typecheck: ## tsc --noEmit
	@npm run typecheck --silent

