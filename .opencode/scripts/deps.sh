#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"

echo "=== Backend dependencies ==="
cd "$ROOT/backend"
npx dependency-cruiser --output-type text src > "$ROOT/docs/dependencies/backend-dependency.txt"
echo "ok"

echo "=== Frontend dependencies ==="
cd "$ROOT/frontend"
npx dependency-cruiser --output-type text src > "$ROOT/docs/dependencies/frontend-dependency.txt"
echo "ok"

echo "Feito. docs/dependencies/ atualizados."
