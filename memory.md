# Memory — PNCP Contracts

## Arquitetura

Clean Architecture (domínio puro, application orquestra, infrastructure implementa, presentation serve).

### Entidades

- **Orgao** — `id`, `cnpj`, `razaoSocial`, `poderId`, `esferaId`
- **UnidadeOrgao** — `id`, `orgaoId` (FK), `codigoUnidade`, `nomeUnidade`, `municipioNome`, `ufSigla`, `ufNome`, `codigoIbge`
- **Contrato** — `id`, `unidadeId` (FK), `anoCompra`, `sequencialCompra`, `numeroCompra`, `modalidadeNome`, `modoDisputaNome`, `registroDePreco`, `dataPublicacaoPncp`, `dataAberturaProposta`, `dataEncerramentoProposta`
- **Item** — `id`, `contratoId` (FK), `item`, `descricao`, `quantidade`, `unidadeMedida`, `valorUnitarioEstimado`, `valorTotal`, `valorContratado`, `observacoes`, `dataEmpenho`, `numeroEmpenho`, `dataEntrega`, `dataPagamento`, `dataPrevisaoPagamento`, `numeroNfVenda`, `razaoSocialFornecedorHomologado`, `niFornecedorHomologado`, `valorUnitarioHomologado`, `valorTotalHomologado`, `statusCompra`

### Problema conhecido (a refatorar)

Contrato carrega campos desnormalizados de UnidadeOrgao e Orgao:
`codigoUnidade`, `nomeUnidade`, `orgaoRazaoSocial`, `orgaoCnpj`
— são dados de entidades relacionadas, não do contrato.
Motivo: evitar N+1 queries ao listar. Solução: DTOs nos use-cases.

Item carrega `razaoSocialFornecedorHomologado` e `niFornecedorHomologado` diretamente
— idealmente seriam FK para entidade Fornecedor separada.

## Decisões recentes

### Export XLSX — tabela única de itens
Antes: duas abas (Contratos + Itens).
Agora: 1 aba com 17 colunas, 1 linha por item com dados do contrato repetidos (órgão, unidade, mun/uf, datas, modalidade, srp, item, descrição, qtde, unid, valores, cnpj fornecedor, fornecedor, observação).

### Modalidade filter (ExportSection)
BD guarda `modalidadeNome` bruto da PNCP (`"Dispensa"`, `"Pregão"`).
Dropdown do ExportSection usava `"Dispensa de Licitação"`/`"Pregão - Eletrônico"` — nunca match.
Corrigido: valores agora batem com o que PNCP retorna.

### Retry no HTTP client
fetchWithRetry: 10 tentativas, backoff exp base 1s max 30s, jitter ±500ms.
rateLimit() no PncpApiClient: 150ms mínimo entre chamadas.

### ImportSection
Só exibe modalidades código 6 (Pregão Eletrônico) e 8 (Dispensa de Licitação).

## CLI / Dev

- Backend: `cd backend && npm run dev` (tsx watch, porta 3001)
- Frontend: `cd frontend && npm run dev` (Vite, porta 5173)
- Banco: `cd backend && npm run studio` (Prisma Studio)
- Testes frontend: `cd frontend && npm test` (vitest)
- Testes backend: `cd backend && npm test` (vitest)
- Lint: `cd frontend && npx biome check src/`
- DB: SQLite em `backend/prisma/dev.db`

## Próximos passos

1. Refatorar: remover campos desnormalizados de Contrato, criar DTOs nos use-cases
2. Opcional: extrair Fornecedor como entidade separada
