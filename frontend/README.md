# PNCP Contracts — Frontend

Interface web para importar, consultar, verificar resultados e exportar contratos públicos do [PNCP (Portal Nacional de Contratações Públicas)](https://pncp.gov.br).

## Stack

- **React 19** com TypeScript
- **Vite 8** (bundler e dev server)
- **Tailwind CSS 4** (estilização)
- **Vitest** (testes unitários)
- **Playwright** (testes de fumaça)
- **Biome** (lint e formatação, config raiz)

## Funcionalidades

| Aba | Descrição |
|---|---|
| **Importar** | Busca contratações do PNCP por período, modalidade, CNPJ, unidade, UF e modo de disputa. Progresso em tempo real via SSE (Server-Sent Events). |
| **Contratos** | Lista paginada com ordenação por coluna (ano, modalidade, datas). Filtros por ano, modalidade e CNPJ do órgão. Clique para ver detalhes e itens. |
| **Itens** | Visualização global de todos os itens com filtros por descrição, status de compra e datas. Atualização inline de status e observações. |
| **Resultados** | Verifica itens de contratos encerrados comparando o CNPJ vencedor com `MINHA_EMPRESA_CNPJ`. Atualiza status para `HOMOLOGADO` ou `NAO_GANHAMOS`. Progresso via SSE. |
| **Exportar** | Exporta contratos e itens filtrados para planilha Excel (.xlsx). |

## Arquitetura

```
src/
├── api.ts              # Cliente HTTP + SSE streaming
├── types.ts            # Tipos compartilhados (contratos, itens, parâmetros)
├── App.tsx             # Roteamento por abas + providers
├── main.tsx            # Entry point
├── index.css           # Estilos globais + Tailwind
├── ThemeContext.tsx     # Tema claro/escuro (persistido em localStorage)
├── ImportContext.tsx    # Estado da importação (progresso, cancelamento)
├── CheckContext.tsx     # Estado da verificação de resultados
├── pages/              # Páginas (uma por aba)
│   ├── ImportPage.tsx
│   ├── ContratosPage.tsx
│   ├── ItensPage.tsx
│   ├── ResultadosPage.tsx
│   └── ExportPage.tsx
├── components/         # Componentes reutilizáveis
│   ├── Sidebar.tsx     # Navegação lateral (colapsável, responsiva)
│   ├── TopBar.tsx
│   ├── ImportSection.tsx
│   ├── ContractsList.tsx
│   ├── ContractDetail.tsx
│   ├── ItensList.tsx
│   ├── CheckResultadosSection.tsx
│   ├── ExportSection.tsx
│   └── ui/             # Componentes atômicos
│       ├── SectionCard.tsx
│       ├── ResultBanner.tsx
│       ├── StatRow.tsx
│       └── Spinner.tsx
```

## Pré-requisitos

- Node.js 18+
- Backend rodando em `http://localhost:3001`

## Setup

```bash
npm install
npm run dev
```

O Vite faz proxy de `/api` para `http://localhost:3001` (config em `vite.config.ts`).

Frontend disponível em `http://localhost:5173`.

## Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | TypeScript check + build de produção |
| `npm run lint` | Biome check em `src/` |
| `npm run test` | Vitest (testes unitários) |
| `npm run test:smoke` | Playwright (testes de fumaça) |
| `npm run preview` | Preview do build de produção |

## Testes

- **Unitários:** Vitest + jsdom + Testing Library (em `src/` junto aos componentes)
- **Fumaça:** Playwright (em `tests/`)

```bash
npm run test        # unitários
npm run test:smoke  # e2e smoke
```

## Tema

Suporte a tema claro e escuro. Alternância via botão na sidebar. A preferência é persistida em `localStorage` e respeita `prefers-color-scheme`.
