#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
DEPS_DIR="$ROOT/docs/dependencies"
mkdir -p "$DEPS_DIR"

run_module() {
  local name=$1
  local dir=$2
  local src=$3
  # Sufixo original restaurado
  local out="$DEPS_DIR/$name-dependency.txt"

  if [ ! -d "$dir/$src" ]; then
    echo "  [!] $name: src/ nao encontrado em $dir, pulando"
    return
  fi

  echo "=== Módulo Detectado: $name ==="
  cd "$dir"
  if npx --no-install dependency-cruiser --output-type text "$src" > "$out" 2>/dev/null; then
    echo "  ok -> $out"
  else
    npx dependency-cruiser --output-type text "$src" > "$out" 2>/dev/null && echo "  ok (instalado) -> $out" || echo "  [!] $name: dependency-cruiser nao disponivel, pulando"
  fi
}

# ==============================================================================
# AUTOMAÇÃO: Varre a raiz do projeto procurando por pastas que contenham 'src'
# ==============================================================================
MODULES=()

if [ $# -eq 0 ]; then
  # Muda para a raiz temporariamente para fazer a busca de pastas
  cd "$ROOT"
  # Procura por qualquer diretório no primeiro nível que tenha a subpasta 'src/'
  for d in */src/; do
    # Verifica se o padrão encontrou diretórios reais
    if [ -d "$d" ]; then
      # Extrai apenas o nome da pasta do módulo (ex: "backend/src/" vira "backend")
      mod_name=$(basename "$(dirname "$d")")
      MODULES+=("$mod_name:src")
    fi
  done
else
  # Mantém o comportamento original caso você queira forçar um módulo específico via terminal
  for arg in "$@"; do
    if [[ "$arg" == *:* ]]; then
      MODULES+=("$arg")
    else
      MODULES+=("$arg:src")
    fi
  done
fi

# Executa o mapeamento para cada módulo encontrado na lista
for entry in "${MODULES[@]}"; do
  name="${entry%%:*}"
  src="${entry#*:}"
  run_module "$name" "$ROOT/$name" "$src"
done

echo "🎉 Concluído! Todos os mapas em $DEPS_DIR/ foram gerados com o sufixo correto."