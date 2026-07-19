---
name: squad-novo-modulo
description: Cria estrutura mínima para novo módulo ser enxergado pelo pipeline (deps.sh, pre-commit).
---

# Squad — Novo Módulo

Única coisa que o pipeline exige de um módulo novo:

- `src/` no raiz do módulo — `deps.sh` varre `*/src/`
- `.dependency-cruiser.js` no raiz — depcruise v13+ exige config

## Passos

1. Criar `novo-modulo/src/`
2. Gerar `.dependency-cruiser.js`:
   - Consultar docs atuais via context7 (`/sverweij/dependency-cruiser`)
   - Criar com `options.doNotFollow.path = "node_modules"`
3. Pronto. O resto é fluxo normal do `AGENTS.md`.

Se o módulo for backend, perguntar se quer estrutura clean architecture
(`domain/`, `application/`, `infrastructure/`, `presentation/`).
