#!/bin/sh
# gate-sync: the gate sequence must be identical in AGENTS.md, package.json
# (the "spec" script chain), and CI (.github/workflows/ci.yml runs
# `pnpm run spec`). Drift fails loudly at gate time instead of rotting silently.
set -eu

root="$(cd "$(dirname "$0")/.." && pwd)"
fail() { echo "gate-sync: FAILED — $1" >&2; exit 1; }

# Gates from package.json's spec chain (`pnpm run <gate> && ...`).
pkg_gates="$(node -e '
  const pkg = require(process.argv[1]);
  const spec = (pkg.scripts && pkg.scripts.spec) || "";
  const gates = [...spec.matchAll(/pnpm run ([\w.-]+)/g)].map((m) => m[1]);
  if (!gates.length) {
    console.error("package.json scripts.spec chains no gates");
    process.exit(1);
  }
  console.log(gates.join("\n"));
' "$root/package.json" | sort)"
[ -n "$pkg_gates" ] || fail "package.json scripts.spec is empty or unreadable"

# Gates from AGENTS.md (numbered list between gates:begin / gates:end markers).
agents_gates="$(awk '/gates:begin/{f=1; next} /gates:end/{f=0} f && /^[0-9]+\./ {print $2}' "$root/AGENTS.md" | sort)"
[ -n "$agents_gates" ] || fail "no gate list found in AGENTS.md (gates:begin … gates:end)"

# CI mirrors the runner.
grep -q 'pnpm run spec' "$root/.github/workflows/ci.yml" \
  || fail ".github/workflows/ci.yml does not run \`pnpm run spec\`"

# The two lists must be identical.
tmp_m="$(mktemp)"; tmp_a="$(mktemp)"
trap 'rm -f "$tmp_m" "$tmp_a"' EXIT
printf '%s\n' "$pkg_gates" > "$tmp_m"
printf '%s\n' "$agents_gates" > "$tmp_a"
if ! diff -u "$tmp_m" "$tmp_a" >&2; then
  fail "AGENTS.md gate list and package.json spec chain differ (see diff above)"
fi

echo "gate-sync: ok"
