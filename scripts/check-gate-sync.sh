#!/bin/sh
# gate-sync: the gate sequence must be identical in AGENTS.md, the Makefile
# (GATES), and CI (.github/workflows/ci.yml runs `make spec`). Drift fails
# loudly at gate time instead of rotting silently.
set -eu

root="$(cd "$(dirname "$0")/.." && pwd)"
fail() { echo "gate-sync: FAILED — $1" >&2; exit 1; }

# Gates from the Makefile's GATES variable.
makefile_gates="$(sed -n 's/^GATES[[:space:]]*=[[:space:]]*//p' "$root/Makefile" | tr -s '[:space:]' '\n' | sed '/^$/d' | sort)"
[ -n "$makefile_gates" ] || fail "Makefile GATES is empty or unreadable"

# Gates from AGENTS.md (numbered list between gates:begin / gates:end markers).
agents_gates="$(awk '/gates:begin/{f=1; next} /gates:end/{f=0} f && /^[0-9]+\./ {print $2}' "$root/AGENTS.md" | sort)"
[ -n "$agents_gates" ] || fail "no gate list found in AGENTS.md (gates:begin … gates:end)"

# CI mirrors the recipe.
grep -q 'make spec' "$root/.github/workflows/ci.yml" \
  || fail ".github/workflows/ci.yml does not run \`make spec\`"

# The two lists must be identical.
tmp_m="$(mktemp)"; tmp_a="$(mktemp)"
trap 'rm -f "$tmp_m" "$tmp_a"' EXIT
printf '%s\n' "$makefile_gates" > "$tmp_m"
printf '%s\n' "$agents_gates" > "$tmp_a"
if ! diff -u "$tmp_m" "$tmp_a" >&2; then
  fail "AGENTS.md gate list and Makefile GATES differ (see diff above)"
fi

echo "gate-sync: ok"
