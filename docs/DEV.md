# DEV — Notas técnicas

## `.dependency-cruiser.js` — por que é obrigatório

Desde a v13, o dependency-cruiser **requer** um arquivo de configuração. Sem ele:
```
ERROR: Can't open a config file (.dependency-cruiser.(c|m)js) at the default location.
- Want to run without a config file? Use --no-config
```

Para gerar o mapa de dependências (grafo, sem regras de validação), o mínimo necessário:

```js
/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  options: {
    doNotFollow: { path: "node_modules" }
  }
};
```

Usar `--no-config` não é recomendado porque:
- Entra em `node_modules` e explode o output (110 linhas → 2264 no backend)
- Perde regras que podem ser úteis (no-circular, no-orphans)

## `src/` — por que é obrigatório

O script `.opencode/scripts/deps.sh` varre `*/src/` na raiz do projeto para descobrir módulos:

```bash
for d in */src/; do
  if [ -d "$d" ]; then
    mod_name=$(basename "$(dirname "$d")")
    MODULES+=("$mod_name:src")
  fi
done
```

Sem `src/`, o módulo é ignorado silenciosamente e nenhum mapa é gerado em `docs/dependencies/`.

## `npx --no-install` vs `npx`

O script tenta `npx --no-install` primeiro (usa pacote local em `node_modules`).
Se falha, cai para `npx` puro (baixa on-demand).

- **Instalação local não é obrigatória** — `npx` resolve
- **Necessário internet** na primeira execução via `npx`

## Quando criar um módulo novo

1. Criar `novo-modulo/src/`
2. Criar `novo-modulo/.dependency-cruiser.js` (template acima)
3. Se ES modules, criar `novo-modulo/package.json` com `"type": "module"`
4. Codificar normalmente
5. O pre-commit hook + `deps.sh` cuidam do resto

Use a skill `squad-novo-modulo` para automatizar os passos 1-3.
