# Memory — PNCP Contracts

## Arquitetura

Clean Architecture (domínio puro, application orquestra, infrastructure implementa, presentation serve).

### Entidades

- **Orgao** — `id`, `cnpj`, `razaoSocial`, `poderId`, `esferaId`
- **UnidadeOrgao** — `id`, `orgaoId` (FK), `codigoUnidade`, `nomeUnidade`, `municipioNome`, `ufSigla`, `ufNome`, `codigoIbge`
- **Contrato** — `id`, `unidadeId` (FK), `anoCompra`, `sequencialCompra`, `numeroCompra`, `modalidadeNome`, `modoDisputaNome`, `registroDePreco`, `dataPublicacaoPncp`, `dataAberturaProposta`, `dataEncerramentoProposta`
- **Item** — `id`, `contratoId` (FK), `item`, `descricao`, `quantidade`, `unidadeMedida`, `valorUnitarioEstimado`, `valorTotal`, `valorContratado`, `observacoes`, `dataEmpenho`, `numeroEmpenho`, `dataEntrega`, `dataPagamento`, `dataPrevisaoPagamento`, `numeroNfVenda`, `razaoSocialFornecedorHomologado`, `niFornecedorHomologado`, `valorUnitarioHomologado`, `valorTotalHomologado`, `statusCompra`

### Domain purificado

Contrato entity contém só campos próprios (`id`, `unidadeId`, `anoCompra`,
etc.). Dados de UnidadeOrgao e Orgao (`codigoUnidade`, `nomeUnidade`,
`orgaoRazaoSocial`, `orgaoCnpj`) são adicionados via `Object.assign`
no repository após `toDomain()` — a API retorna o mesmo JSON de antes,
mas a entidade de domínio está limpa.

Item carrega `razaoSocialFornecedorHomologado` e `niFornecedorHomologado`
diretamente — idealmente seriam FK para entidade Fornecedor separada.

## Alterações Backend — Configuração de rede para acesso local (2026-07-15)

### `backend/src/presentation/server.ts`
- Host padrão alterado de `localhost` para `0.0.0.0` — permite conexões de qualquer IP na rede
- CORS dinâmico via `process.env.HOST`: se `HOST` for um IP de rede (ex: `192.168.1.50`), adiciona `http://{HOST}:5173` aos `allowedOrigins`
- Logs de inicialização mostram host:porta e origens CORS permitidas

### `frontend/vite.config.ts`
- Adicionado `host: true` — Vite dev server escuta em `0.0.0.0` (acessível pela rede local)
- Proxy `/api` continua apontando para `http://localhost:3001` (backend na mesma máquina)

### Como usar
```bash
# Backend
cd backend
HOST=192.168.1.50 npm run dev   # IP da máquina na rede local

# Frontend (outro terminal)
cd frontend
npm run dev                      # host: true já no vite.config.ts
```
Outro computador na mesma rede acessa: `http://192.168.1.50:5173`

---

## Alterações Backend — Correção fetchItensContratacao (2026-07-15)

### Problema
Endpoint `/v1/orgaos/{cnpj}/compras/{ano}/{sequencial}/itens` retorna apenas primeira página (10 itens). Contrato real tinha 587 itens — só 10 persistiam.

### Solução
Novo método `fetchItensContratacao` em `PncpApiClient` (`backend/src/infrastructure/http/pncp-api-client.ts`):
- Loop sequencial `numeroItem = 1, 2, 3...` chamando endpoint unitário `/itens/{numeroItem}`
- Para no primeiro **HTTP 404** (item não existe = fim da lista)
- Rate limit 150ms entre requests (respeita API PNCP)
- `fetchWithRetry` trata 429/5xx com backoff exponencial (10 tentativas, max 30s)
- Guarda-freio `MAX_ITEMS = 2000` evita loop infinito se API bugar
- Retorna `PncpItemDto[]` completo → persistido em **1 transação batch** (upsert)

### `PncpItemDto` atualizado
Campos alinhados com doc oficial PNCP (`consultar_item_de_uma_contratacao.md`):
`materialOuServico`, `materialOuServicoNome`, `situacaoCompraItemId`, `situacaoCompraItemNome`, `criterioJulgamentoId`, `criterioJulgamentoNome`, `orcamentoSigiloso`, `tipoBeneficioId`, `tipoBeneficioNome`, `incentivoProdutivoBasico`, `dataInclusao`, `dataAtualizacao`, `exigenciaConteudoNacional`, `ncmNbsCodigo`, `ncmNbsDescricao`, `informacaoComplementar` (opcionais)

### Testes
Arquivo novo: `backend/src/infrastructure/http/pncp-api-client.test.ts` (7 testes):
- Loop para no 404 ✓
- Array vazio se primeiro item = 404 ✓
- Retry 429 + continua ✓
- Throw 500 após retries ✓
- Throw 400 ✓
- Skip body vazio ✓
- Warning MAX_ITEMS ✓

### Ajuste em `fetch-contratacoes.ts`
Removidos campos obsoletos do mapeamento Item (`valorContratado`, `observacoes`, `dataEmpenho`, `numeroEmpenho`, `dataEntrega`, `dataPagamento`, `dataPrevisaoPagamento`, `numeroNfVenda`) — não existem no novo DTO.

---

## Decisões documentadas

- **ADR-0002** — Export XLSX: tabela única de itens (1 aba, 17 colunas, contrato repetido por linha). Substituiu modelo 2 abas.
- **ADR-0003** — ExportSection: filtro modalidade corrigido para valores brutos PNCP (`"Dispensa"`, `"Pregão"`).
- **ADR-0004** — HTTP client: `fetchWithRetry` (10x, backoff exp 1–30s, jitter ±500ms) + `rateLimit` 150ms no PncpApiClient.
- **ADR-0005** — ImportSection: filtro restrito a modalidades PNCP 6 (Pregão Eletrônico) e 8 (Dispensa de Licitação).

## Alterações Frontend (implementadas)

### ContractsList — Lista de contratos
- **Coluna Órgão** — exibe `orgaoRazaoSocial` (vem do backend via `Object.assign` no repository)
- **Coluna Data Publicação** — nova coluna ordenável
- **Filtros** — Ano, Modalidade, CNPJ Órgão, Encerramento Início/Fim
- **Ordenação** — clicar no cabeçalho (Ano, Modalidade, Data Publicação, Encerramento); ciclo asc/desc/default
- **Botão Limpar** — reseta filtros + ordenação padrão (dataPublicacaoPncp desc)
- **Paginação** — 10 itens/página, navegação Anterior/Próxima
- **Coluna Unidade** — exibe `codigoUnidade - nomeUnidade`
- **Coluna SRP** — badge verde "Sim" / cinza "Não"
- **Mobile cards** — layout responsivo com mesmos dados
- **Tipos frontend** — `Contrato` expandido com `codigoUnidade`, `nomeUnidade`, `orgaoRazaoSocial`, `orgaoCnpj`

### ContractDetail — Detalhe do contrato
- **Header** — mostra Órgão, Nº Compra, Ano, Modalidade, Unidade (código - nome), Modo Disputa, SRP, Publicação, Abertura, Encerramento
- **Tabela itens (desktop)** — 12 colunas: Item, Descrição, Qtd, Unid, Val Unit Est, Val Total, Val Unit Hom, Val Total Hom, Status (select), Fornecedor, Observações
- **Cards mobile** — mesmo conteúdo, layout vertical
- **Status editável** — select com 11 opções (`STATUS_COMPRA_OPTIONS`), persiste via `PATCH /api/itens/:id`
- **Observações editáveis** — estado normal: texto + botões Editar/Deletar; ao clicar Editar: textarea + Salvar/Cancelar; Deletar limpa e persiste
- **Paginação itens** — 10 itens/página, navegação inferior
- **API** — `getContrato(id)` carrega itens; `updateItemObservacao(id, text)` + `updateItemStatus(id, status)`

### ExportSection — Exportar XLSX
- **Modalidade dropdown** — valores: `"Pregão"`, `"Dispensa"` (match com DB, não labels amigáveis)
- **Filtros data** — Encerramento Início/Fim, Publicação Início/Fim
- **Botão Exportar** — chama `exportXlsx(filters)` → download arquivo

### ImportSection — Importar do PNCP
- **Modalidade restrita** — apenas 2 opções: `6` (Pregão - Eletrônico) e `8` (Dispensa de Licitação)
- **Campos obrigatórios** — Data Inicial, Data Final, Modalidade
- **Campos opcionais** — CNPJ Órgão, Código Unidade, UF, Modo Disputa
- **Progresso** — barra + texto "Importando contratação X de Y"
- **Resultado** — total contratos, ignorados, páginas, erros (lista)

### API Frontend (`frontend/src/api.ts`)
- `listContratos(params)` — suporta `sortBy`, `sortOrder`, filtros data, paginação
- `getContrato(id)` — retorna `ContratoDetail` (contrato + itens)
- `updateItemObservacao(id, obs)` — `PATCH /api/itens/:id` body `{ observacoes }`
- `updateItemStatus(id, status)` — `PATCH /api/itens/:id` body `{ statusCompra }`
- `exportXlsx(params)` — `GET /api/export/xlsx` com query params, retorna blob
- `fetchContratacoes(params, onProgress)` — importação com callback de progresso

### Backend changes que suportam o frontend
- **Contrato entity** — mantém campos puros; `codigoUnidade`, `nomeUnidade`, `orgaoRazaoSocial`, `orgaoCnpj` adicionados via `Object.assign` no repository
- **PrismaContratoRepository** — `include: { unidade: { include: { orgao: true } } }` em `findWithFilters`, `findById`, `findAll`
- **ItemRepository** — `findById` + `save(updated)` para persistir observações/status
- **Routes** — `PATCH /api/itens/:id` valida status contra enum, atualiza observacoes/status
- **Export use-case** — aceita filtros modalidade + 4 datas
- **ImportSection** — backend já filtra só modalidades 6 e 8

## Próximos passos

1. Extrair Fornecedor como entidade separada (Item.razaoSocialFornecedorHomologado e niFornecedorHomologado → FK para tabela fornecedores) — pendente de observações do usuário

## Notas

`.squad/memory.md` foi deletado — duplicava info do `memory.md` da raiz e era gitignorado. Toda memória do projeto fica centralizada neste arquivo.

## Testes (2026-07-15)

### Separação Unit vs Integração

| Tipo | Padrão | Comando | CI |
|---|---|---|---|
| Unitário | `*.test.ts` | `npm test` | ✅ |
| Integração (manual) | `*.spec.ts` | `npm run test:integration` | ❌ |

**Configuração** (`backend/vitest.config.ts`):
- 2 projects: `unit` + `integration`
- `integration`: single-thread (`pool: threads`, `singleThread: true`) — evita rate limit PNCP (429) em execução paralela
- Timeout 5 min por teste

**Arquivos**:
- Unit**: `src/**/*.test.ts` (15 testes, mocks, rápidos)
- `http-client.test.ts` (fetchWithRetry)
- `pncp-api-client.test.ts` (fetchItensContratacao logic)
- `fetch-contratacoes.test.ts` (use case)

**Ar Integração**: `tests/integration/**/*.spec.ts`
- `pncp-fetch-itens.spec.ts`: valida contrato real 45331196000135/2026/96 → 587 itens, 89s, numeração sequencial sem gaps

**Uso noturno**:
```bash
cd backend
npm run test:integration
# ou específico
npm run test:integration -- tests/integration/pncp-fetch-itens.spec.ts
```

---

## CLI / Dev
