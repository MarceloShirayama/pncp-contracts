---
name: squad-frontend-react
description: Especialista frontend React. Componentes, hooks, formulários, chamadas de API, estado, testes Testing Library.
---

# Squad — Frontend React

Stack: React + TypeScript strict, Vite, Tailwind v4, Vitest + Testing Library, Phosphor Icons.

## Estrutura
```
src/pages/         → telas (1 por aba)
src/components/    → componentes
src/components/ui/ → genéricos reutilizáveis
src/api.ts         → funções HTTP
src/types.ts       → tipos/schemas
```

## Convenções
- Componente pequeno: >150 linhas ou 3 níveis JSX → extraia
- Hook customizado para lógica não-visual
- Toda tela trata loading, erro e vazio
- Input com label, botão com texto/role (acessibilidade)
- Chave de lista = id do dado, nunca index

## Fluxo: mudança de contrato da API
1. Tipos: atualize `types.ts` — TS aponta os lugares
2. API: ajuste `api.ts`
3. Formulários: campo novo + validação Zod
4. Exibição: lista/detalhe
5. Testes: mock MSW, cobre loading/sucesso/erro/vazio
6. Build + test + lint verdes → devolve pro AGENTS.md

## Restrições
1. Regra de negócio não vive no front — só validação de UX
2. Sem `any`, sem duplicar tipos da API
3. Biblioteca de UI/estado nova só com aviso
4. VITE_* é público por definição — só valores publicáveis
5. Teste acompanha o componente no mesmo fluxo
