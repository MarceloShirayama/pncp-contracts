#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
DEPS_DIR="$ROOT/docs/dependencies"
mkdir -p "$DEPS_DIR"

run_module() {
  local name=$1
  local dir=$2
  local src=$3
  local out="$DEPS_DIR/$name-dependency.txt"

  if [ ! -d "$dir/$src" ]; then
    echo "  [!] $name: src/ nao encontrado em $dir, pulando"
    return
  fi

  echo "=== $name ==="
  cd "$dir"
  if npx --no-install dependency-cruiser --output-type text "$src" > "$out" 2>/dev/null; then
    echo "  ok -> $out"
  else
    npx dependency-cruiser --output-type text "$src" > "$out" 2>/dev/null && echo "  ok (instalado) -> $out" || echo "  [!] $name: dependency-cruiser nao disponivel, pulando"
  fi
}

# Modulos padrao
MODULES=()
if [ $# -eq 0 ]; then
  MODULES=("backend:src" "frontend:src")
else
  for arg in "$@"; do
    if [[ "$arg" == *:* ]]; then
      MODULES+=("$arg")
    else
      MODULES+=("$arg:src")
    fi
  done
fi

for entry in "${MODULES[@]}"; do
  name="${entry%%:*}"
  src="${entry#*:}"
  run_module "$name" "$ROOT/$name" "$src"
done

echo "Feito. $DEPS_DIR/ atualizados."
