# PNCP Contracts

Aplicativo para baixar contratos públicos do PNCP (Portal Nacional de Contratações Públicas), persistir localmente em SQLite e exportar para planilha XLSX. Ideal para empresas que acompanham licitações e querem manter um histórico próprio fora do portal governamental.

## Stack

- **Backend:** Node + TypeScript, Fastify, Prisma ORM
- **Frontend:** React 19 + Vite + Tailwind CSS 4
- **Banco:** SQLite
- **Arquitetura:** Clean Architecture (domain / application / infrastructure / presentation)

## Pré-requisitos

- Node.js 18+
- npm

## Variáveis de ambiente

| Variável | Descrição |
|---|---|
| `DATABASE_URL` | Caminho do banco SQLite (ex.: `file:./dev.db`) |
| `PNCP_INTEGRATION_URL` | URL base da API de consulta do PNCP |
| `MINHA_EMPRESA_CNPJ` | CNPJ da sua empresa (usado na verificação de resultados) |

Crie o arquivo `backend/.env` com base no `backend/.env.example`:

```
DATABASE_URL="file:./dev.db"
PNCP_INTEGRATION_URL=https://pncp.gov.br/api/consulta
MINHA_EMPRESA_CNPJ=
```

## Quick start

```bash
# Terminal 1 — Backend
cd backend
npm install
npx prisma migrate dev
npm run dev

# Terminal 2 — Frontend
cd frontend
npm install
npm run dev
```

Backend roda em `http://localhost:3001`, frontend em `http://localhost:5173`.

## Estrutura do projeto

```
pncp-contracts/
├── backend/
│   ├── prisma/              # Schema e migrations
│   └── src/
│       ├── domain/          # Entidades e interfaces de repositório
│       │   ├── entities/    # Orgao, UnidadeOrgao, Contrato, Item
│       │   └── repositories/
│       ├── application/     # Casos de uso
│       │   └── use-cases/
│       ├── infrastructure/  # Implementações concretas
│       │   ├── database/    # Prisma + repositórios
│       │   ├── export/      # ExcelJS exporter
│       │   └── http/        # PNCP API client
│       └── presentation/    # Fastify server + rotas
├── frontend/
│   └── src/
│       ├── api.ts           # Cliente HTTP
│       ├── types.ts         # Tipos compartilhados
│       ├── components/      # ImportSection, ContractsList,
│       │                    # ContractDetail, CheckResultadosSection,
│       │                    # ExportSection
│       └── App.tsx           # Navegação por abas
└── docs/
    ├── adr/                 # Registro de decisões de arquitetura
    ├── api-pncp/            # Documentação da API PNCP
    ├── database/            # Scripts DDL
    └── diagrams/            # Diagramas C4, ER e fluxos
```

## Rotas da API

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/api/contratacoes/fetch` | Importa contratações do PNCP por período e modalidade |
| `GET` | `/api/contratacoes` | Lista contratos com filtros (ano, modalidade, CNPJ) |
| `GET` | `/api/contratacoes/:id` | Detalhe do contrato com itens |
| `POST` | `/api/contratacoes/check-resultados` | Verifica resultados de itens de contratos encerrados |
| `GET` | `/api/contratacoes/export` | Exporta contratos e itens para XLSX |

### POST /api/contratacoes/fetch

```json
{
  "dataInicial": "2024-01-01",
  "dataFinal": "2024-01-31",
  "codigoModalidadeContratacao": 3,
  "cnpj": "12345678000199",
  "codigoUnidade": "123456",
  "uf": "SP",
  "codigoModoDisputa": 1,
  "paginaInicial": 1,
  "tamanhoPagina": 500
}
```

### GET /api/contratacoes

Query params: `ano`, `modalidade`, `orgaoCnpj`, `pagina` (default 1), `limite` (default 20).

## Como usar o frontend

1. **Importar:** preencha data inicial, data final e modalidade — clique em "Importar". Opcionalmente filtre por CNPJ, unidade, UF ou modo de disputa.
2. **Contratos:** navegue pela lista paginada, filtre por ano/modalidade/CNPJ, clique em um contrato para ver detalhes e itens.
3. **Verificar Resultados:** dispara a checagem de itens de contratos com proposta encerrada. Compara CNPJ vencedor com `MINHA_EMPRESA_CNPJ` e atualiza o status (`HOMOLOGADO` ou `NAO_GANHAMOS`).
4. **Exportar:** baixa contratos e itens como planilha Excel (.xlsx).
