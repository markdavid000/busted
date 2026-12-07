#!/usr/bin/env bash
set -euo pipefail

SOLC_VERSION="0.8.27"
WORKSPACE_MODULES="$(cd ../.. && pwd)/node_modules"
REMAPS="@fhevm/=node_modules/@fhevm/ @openzeppelin/=node_modules/@openzeppelin/ encrypted-types/=node_modules/encrypted-types/"

solc-select install "$SOLC_VERSION" >/dev/null
solc-select use "$SOLC_VERSION" >/dev/null

optimizer_runs() {
  node -p "const runs = require('./config/optimizer-runs.json'); runs.overrides[process.argv[1]] ?? runs.default" "$1"
}

FILES=$(find contracts -name "*.sol" -not -path "contracts/mocks/*" -not -path "contracts/interfaces/*" | sort)
FAILED=()
for file in $FILES; do
  runs="$(optimizer_runs "$file")"
  echo "Slither: $file ($runs optimizer runs)"
  if ! slither "$file" \
    --solc-remaps "$REMAPS" \
    --solc-args "--optimize --optimize-runs $runs --evm-version cancun --metadata-hash none --allow-paths $WORKSPACE_MODULES" \
    --filter-paths "node_modules" \
    --fail-medium; then
    FAILED+=("$file")
  fi
done

if [ "${#FAILED[@]}" -gt 0 ]; then
  echo "Slither found medium or higher issues in: ${FAILED[*]}"
  exit 1
fi
echo "Slither: no medium or higher issues."
