# Memory — PNCP Contracts

## Arquitetura

Clean Architecture (domínio puro, application orquestra, infrastructure implementa, presentation serve).

### Entidades

- **Orgao** — `id`, `cnpj`, `razaoSocial`, `poderId`, `esferaId`
- **UnidadeOrgao** — `id`, `orgaoId` (FK), `codigoUnidade`, `nomeUnidade`, `municipioNome`, `ufSigla`, `ufNome`, `codigoIbge`
- **Contrato** — `id`, `unidadeId` (FK), `anoCompra`, `sequencialCompra`, `numeroCompra`, `modalidadeNome`, `modoDisputaNome`, `registroDePreco`, `dataPublicacaoPncp`, `dataAberturaProposta`, `dataEncerramentoProposta`
- **Item** — `id`, `contratoId` (FK), `item`, `descricao`, `quantidade`, `unidadeMedida`, `valorUnitarioEstimado`, `valorTotal`, `valorContratado`, `observacoes`, `dataEmpenho`, `numeroEmpenho`, `dataEntrega`, `dataPagamento`, `dataPrevisaoPagamento`, `numeroNfVenda`, `valorUnitarioHomologado`, `valorTotalHomologado`, `statusCompra`, `fornecedorId` (FK nullable)
- **Fornecedor** — `id`, `ni` (unique), `razaoSocial`, `createdAt`, `updatedAt`

### Domain purificado

Contrato entity contém só campos próprios (`id`, `unidadeId`, `anoCompra`,
etc.). Dados de UnidadeOrgao e Orgao (`codigoUnidade`, `nomeUnidade`,
`orgaoRazaoSocial`, `orgaoCnpj`) são adicionados via `Object.assign`
no repository após `toDomain()` — a API retorna o mesmo JSON de antes,
mas a entidade de domínio está limpa.

Item **não carrega mais** `razaoSocialFornecedorHomologado` nem `niFornecedorHomologado` inline — **extraído para entidade Fornecedor separada** com FK `fornecedorId` (nullable). Relacionamento carregado sob demanda (`findById`, join no export).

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
- **Link "Ver no PNCP"** — ao lado do título, abre `https://pncp.gov.br/app/editais/{cnpj}/{ano}/{sequencial}` em nova aba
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

---

## Alterações Backend — Extração Fornecedor como Entidade Separada (2026-07-15)

### Motivação
Normalização: `Item.razaoSocialFornecedorHomologado` + `niFornecedorHomologado` duplicados em todo Item → violação de 3FN (dependência transitiva). Fornecedor agora em tabela própria com FK.

### Database (Prisma Schema + Migration)

**Novo model `Fornecedor`:**
```prisma
model Fornecedor {
  id          Int      @id @default(autoincrement())
  ni          String   @unique  // CNPJ/CPF só dígitos
  razaoSocial String
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  itens       Item[]
  @@map("fornecedores")
}
```

**Model `Item` atualizado:**
```prisma
model Item {
  // ... campos existentes
  fornecedorId Int?
  fornecedor   Fornecedor? @relation(fields: [fornecedorId], references: [id])
  // REMOVIDOS: razaoSocialFornecedorHomologado, niFornecedorHomologado
  @@map("itens")
}
```

**Migration `20260715172642_add_fornecedor`:**
1. Cria tabela `fornecedores`
2. Adiciona coluna `fornecedorId` nullable em `itens` (FK com `ON DELETE SET NULL`)
3. **Backfill**: popula `fornecedores` a partir de itens existentes com NI preenchido + linka via `UPDATE`
4. Drop das colunas antigas `razaoSocialFornecedorHomologado`, `niFornecedorHomologado`

### Domain
- Nova entidade: `domain/entities/fornecedor.ts` (`id`, `ni`, `razaoSocial`, `createdAt`, `updatedAt`)
- `Item` atualizado: removeu campos inline, adicionou `fornecedorId: number | null`
- Novo repository: `domain/repositories/fornecedor-repository.ts` (`findById`, `findByNi`, `save`, `update`)

### Infrastructure
- `PrismaFornecedorRepository` — implementa upsert por `ni` único
- `PrismaItemRepository` — persistência de `fornecedorId` no upsert/update

### Application
- **`fetch-contratacoes.ts`**: itens salvos com `fornecedorId: null` (endpoint `/itens` não traz fornecedor)
- **`check-item-resultados.ts`**: 
  - Chama PNCP `/resultados` → recebe `niFornecedor` + `nomeRazaoSocialFornecedor`
  - `findByNi(niLimpo)` → se não existe, `save(new Fornecedor(...))`
  - Atualiza `Item` com `fornecedorId` + `statusCompra` (HOMOLOGADO/NAO_GANHAMOS)
  - Só cria Fornecedor se `niLimpo` não vazio
  - Reutiliza Fornecedor existente se NI já cadastrado
- **`export-to-xlsx.ts`**: join com `Fornecedor` para colunas `cnpjFornecedor` / `razaoSocialFornecedor`

### Presentation
- `composition-root.ts`: injeta `FornecedorRepository`
- `routes/contratacoes.ts`: `PATCH /api/itens/:id` não aceita mais campos de fornecedor (são read-only via API PNCP)

### Frontend
- `types.ts`: novo `Fornecedor`, `Item.fornecedorId`, `Item.fornecedor?`
- `ContractDetail.tsx`: exibe `item.fornecedor?.razaoSocial` e `item.fornecedor?.ni` (read-only)

### Testes
- **Unit**: 8 testes `check-item-resultados.test.ts` (cria novo, reutiliza existente, HOMOLOGADO quando NI = MINHA_EMPRESA_CNPJ, pula com fornecedorId, pula status ≠ NAO_PARTICIPAMOS, NI vazio não cria Fornecedor, erro API graceful, array vazio)
- **Unit**: 5 testes `prisma-fornecedor-repository.test.ts` (findById, findByNi, save upsert, update)
- Total: **28 testes backend** + 7 frontend = **35 passando**

### Verificação
- ✅ Build backend + frontend
- ✅ Lint clean (Biome)
- ✅ Testes unitários passando
- ✅ Migration aplicada, schema validado (`fornecedorId` FK existe, `fornecedores` tabela criada)

## Última demanda concluída

**feat(frontend): show Registro de Preços badge next to Encerramento Proposta** (commit 963146b)
- Badge "Registro de Preços" (verde) ao lado de "Encerramento Proposta" quando `registroDePreco === 'Sim'`
- Nada exibido quando false/"Não"
- Removido campo standalone "Registro de Preço"
- Testes atualizados: 8 testes frontend passam

---

**feat(frontend): add PNCP link to contract detail header** (commit 0d6c3a9)
- Helper `buildPncpUrl(contrato)` monta URL `https://pncp.gov.br/app/editais/{cnpj}/{ano}/{sequencial}`
- Link "Ver no PNCP" no header do ContractDetail (ao lado do título), abre em nova aba
- Teste unitário cobre href correto
- 8 testes frontend passam, build OK

---

**feat(backend,frontend): extract Fornecedor as separate entity** (commit 2792c2b + deb2ad9)
- Fornecedor entity (ni unique, razaoSocial) + FK fornecedorId em Item
- Migration: cria tabela fornecedores, backfill a partir de itens existentes, drop colunas antigas
- check-item-resultados: cria/reutiliza Fornecedor via PNCP /resultados, linka item.fornecedorId
- Export XLSX: join Fornecedor
- Frontend: types + ContractDetail exibe fornecedor read-only
- 28 testes backend + 7 frontend passam

---

## Última demanda concluída

**feat(frontend): replace "primo" text logo with SVG logo + simplify TopBar** (2026-07-17)
- Logo textual "primo" substituído por `<img src="/logo-empresa.svg">` em Sidebar expandida e mobile
- Logo removido da TopBar — fica só na Sidebar
- TopBar removida (perdeu a razão de ser sem logo); hamburger mobile flutuante no `<main>` (`md:hidden`, canto superior esquerdo)
- Theme toggle (Sun/Moon) e notificações (Bell) movidos para o rodapé da Sidebar
- Avatar de perfil (ícone "P") removido
- Sidebar header: `h-12` → `h-20`, logo: `h-10` → `h-14`
- Dark mode: logo ganha fundo branco (`dark:bg-white dark:rounded-lg dark:p-1`) para preservar cores originais
- TS clean, 8/8 testes passando

---

## Próximos passos

### Frontend Redesign — Plano de 5 Fases (2026-07-17)

**Design Read:** data-heavy B2B procurement tool para profissionais de compras, Smart Table / data-dense workflow, Tailwind + componentes compactos + estética profissional contida.

**Dials:** VARIANCE: 3 | MOTION: 2 | DENSITY: 7

#### Fase 1 ✅ — Tema Dark/Light + Fundação de Design (2026-07-17)
- `ThemeContext.tsx` — provider React para dark/light com `prefers-color-scheme` + localStorage
- `index.css` — tokens Tailwind v4 `@theme` + `.dark` overrides (surface, muted, accent, sidebar-active, success/warning/danger)
- `App.tsx` — wrapper ThemeProvider + toggle dark/light (icone sol/lua), cores convertidas para tokens semânticos
- `@custom-variant dark` para dark mode via classe CSS (`.dark` no `<html>`)
- Testes: 8/8 passando, nenhuma quebra

#### Fase 2 ✅ — Sidebar Colapsável + TopBar + Layout (2026-07-17)
- Instalado `@phosphor-icons/react`
- `Sidebar.tsx` — colapsável (expandido `w-56`, icones-only `w-14`), item ativo azul-petróleo com border-left, tooltip no hover quando colapsado
- `TopBar.tsx` — inicialmente com logo + toggle tema + notificações + avatar; depois simplificada (só hamburger mobile) e finalmente removida (hamburger flutuante no `<main>`)
- `App.tsx` — reestruturado para layout [Sidebar][Main] com `flex min-h-screen`
- Mobile: sidebar vira overlay com backdrop escuro + botão fechar
- TS clean, 8/8 testes passando

#### Fase 3 ✅ — ContractsList: Sticky Filters + Tabela Redesenhada (2026-07-17)
- Sticky filter bar horizontal com busca, Ano, CNPJ, Encerramento Início/Fim + Filtrar/Limpar
- Tabela compacta: `py-1.5`, fonte 13px, linhas alternadas (`bg-surface` / `bg-surface-muted/40`), hover azulado
- Coluna checkbox com select all + individual
- Loading skeleton (8 linhas `animate-pulse`) em vez de spinner
- Sticky header da tabela com indicadores de ordenação
- Badge SRP (sigla) em vez de "Registro de Preços"
- Footer paginação: dropdown 10/25/50/100 + "Mostrando X a Y de Z registros"
- Mobile cards preservados com novo estilo
- TS clean, 8/8 testes passando

#### Fase 4 ✅ — ContractDetail: Tabela Itens com Sticky Columns (2026-07-17)
- Header metadados compacto (2 linhas x 5 colunas, labels sem dois pontos)
- Tabela 11 colunas: sticky left (Item, `z-10`), sticky right (Status, `z-10`), scroll horizontal no meio
- Colunas condensadas com `%` + `min-w`, fonte 13px, linhas alternadas
- Status em pill colorido (verde `success`, amarelo `warning`, vermelho `danger`, azul `info`) com dropdown popover de seleção
- Avatar circular com inicial para fornecedor
- Densidade toggle Normal/Compacto com persistência em localStorage
- Loading skeleton (5 linhas `animate-pulse`)
- Footer paginação estilo "Mostrando X a Y de Z itens"
- Ícones Phosphor (ArrowLeft, ArrowUpRight, NotePencil, Trash)
- Testes atualizados: badge SRP + label sem dois pontos
- TS clean, 8/8 testes passando

#### Fase 5 ✅ — Polimento + Demais Seções (2026-07-17)
- ImportSection: formulário com inputs/selects/botões usando tokens semânticos, progress bar e status estilizados
- ExportSection: filtros e botão exportar padronizados com tema
- CheckResultadosSection: botão verificar e resultados com cores semânticas
- Todos os componentes: bg-surface, border-border, text-text-primary/muted/secondary, focus:ring-accent
- Botões: bg-accent padrão, hover:bg-accent-hover
- Status banners: bg-success-bg/danger-bg/info-bg com bordas semânticas
- TS clean, 8/8 testes passando

#### Regras
- Testes existentes (8 frontend) preservados em cada fase
- Cada fase é independente e cabe em 1 sessão de conversa
- Fase N require Fase N-1 concluída
- Nenhuma mudança de API ou types sem necessidade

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
- Unit**: `src/**/*.test.ts` (28 testes, mocks, rápidos)
- `http-client.test.ts` (fetchWithRetry)
- `pncp-api-client.test.ts` (fetchItensContratacao logic)
- `fetch-contratacoes.test.ts` (use case)
- `check-item-resultados.test.ts` (Fornecedor create/link, HOMOLOGADO logic, skip conditions)
- `prisma-fornecedor-repository.test.ts` (findById, findByNi, save upsert, update)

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

---

## Filtros ContractsList — Correção busca + Unidade autocomplete + Nº Compra (2026-07-17)

### Problema
Input único "Buscar por órgão, Nº compra..." ligava a `filters.modalidade` — usuário digitava nome de órgão mas filtro ia pra modalidade (Pregão, Dispensa...). Zero resultados.

### Solução
Substituído input único por 3 controles dedicados:
1. **Unidade autocomplete** — busca `GET /api/unidades?q=...`, dropdown com `codigoUnidade - nomeUnidade (orgaoRazaoSocial)`, debounce 300ms, Enter seleciona primeiro
2. **Nº Compra** — input texto, envia `numeroCompra` ao backend (Prisma `contains`)
3. **Labels nos date inputs** — "Encerramento Início" / "Encerramento Fim"

### Backend — arquivos alterados

| Arquivo | Mudança |
|---|---|
| `src/domain/repositories/unidade-orgao-repository.ts` | Add `search(query: string)` à interface |
| `src/infrastructure/database/repositories/prisma-unidade-orgao-repository.ts` | Implementa `search` — Prisma `contains` em `codigoUnidade` + `nomeUnidade`, `take: 20`, inclui `orgao` |
| `src/domain/repositories/contrato-repository.ts` | Add `numeroCompra?: string`, `codigoUnidade?: string` ao `ContratoFilters` |
| `src/infrastructure/database/repositories/prisma-contrato-repository.ts` | `findWithFilters`: `numeroCompra` → `contains`, `codigoUnidade` → `unidade.codigoUnidade` |
| `src/presentation/routes/contratacoes.ts` | Add `GET /api/unidades?q=...` + extrai `numeroCompra`/`codigoUnidade` no `GET /api/contratacoes` |
| `src/presentation/composition-root.ts` | Expõe `unidadeRepo` no `Dependencies` |

### Frontend — arquivos alterados

| Arquivo | Mudança |
|---|---|
| `src/types.ts` | Add `numeroCompra`, `codigoUnidade` ao `ListContratosParams` + `UnidadeResult` (depois removeu `ano`, `modalidade`, `orgaoCnpj`) |
| `src/api.ts` | Add `searchUnidades(q)` chamando `GET /api/unidades?q=...` |
| `src/components/ContractsList.tsx` | Substitui input busca único por: autocomplete Unidade + Nº Compra + labels data |

### Verificação
- ✅ TS backend + frontend limpo
- ✅ 28 testes backend passando
- ✅ 8 testes frontend passando
- ✅ Biome lint limpo (só pré-existentes: exhaustive-deps, array-index-key, td click event)

### Correção posterior — Filtro data encerramento mesmo dia (2026-07-17)

**Problema:** `dataEncerramentoProposta` armazenada como ISO timestamp (`"2026-07-22T08:30:00"`). Prisma `lte: "2026-07-22"` compara lexicograficamente — `"2026-07-22" < "2026-07-22T08:30:00"`, então todos os registros do dia eram excluídos.

**Fix:** `PrismaContratoRepository.findWithFilters` — se `dataEncerramentoFim` (e `dataPublicacaoFim`) for data pura (`YYYY-MM-DD`), append `T23:59:59` pro `lte` incluir o dia inteiro.

### Mudança posterior — Filtros Ano/CNPJ removidos, Publicação adicionado (2026-07-17)

- Removido inputs Ano e CNPJ Órgão do `ContractsList.tsx`
- Adicionado `dataPublicacaoInicio` e `dataPublicacaoFim` ao `ListContratosParams`
- Adicionado inputs date "Publicação Início" / "Publicação Fim" na filter bar
- Unidade: `flex-1 min-w-[200px]` → `w-48`
- Rota backend: extrai `dataPublicacaoInicio`/`dataPublicacaoFim` do query

---

### Correção de revisão — Race condition + erros silenciosos (2026-07-17)

- **Autocomplete:** Adicionado `AbortController` no useEffect de busca de unidades — evita race condition onde requisição anterior sobrescrevia resultado da atual
- **ContractDetail:** `catch` de `handleSave`/`handleDelete`/`handleStatusChange` agora loga `console.error` em vez de silenciar
- **Dependency-cruiser:** Scripts `backend-dependency` e `frontend-dependency` executados; `docs/dependencies/` atualizado
- **Commit:** `64ec143` — feat: adiciona autocomplete de unidade, filtros Nº Compra e Publicação, botões primeira/última página

### ImportContext — progresso global de importação (2026-07-17)

- **ImportContext.tsx:** Novo provider global — `isImporting`, `progressCurrent`, `progressTotal`, `result`, `error`
- **App.tsx:** Envolto com `<ImportProvider>` dentro de `<ThemeProvider>`
- **ImportSection.tsx:** Substitui estado local pelo hook `useImport()` — progresso sobrevive à troca de abas
- **Sidebar.tsx:** Exibe barra de progresso entre nav e botões inferiores (acima do toggle tema) quando `isImporting`; collapsed mostra spinner
- **Texto:** "Importando X de Y contratações" (correto — cada progresso = 1 contrato + seus itens)
- **Testes:** `ImportSection.test.tsx` atualizado com wrapper `ImportProvider`
- **Commit:** `5c2137f` — feat: adiciona ImportContext para progresso global de importação na sidebar

### Item progress + Cancel button (2026-07-17)

- **Backend:** `FetchProgress.onContractStart(ref, current, total)` — dispara antes de cada contrato
- **Backend:** `FetchProgress.onItemProgress(itemCurrent)` — dispara a cada item do contrato
- **Backend:** `fetchItensContratacao` aceita `onItemProgress` callback
- **Backend:** Rota SSE marca `aborted = true` via `request.raw.on('close')` — detecta desconexão
- **Backend:** `FetchContratacoesUseCase.execute()` verifica `shouldAbort()` entre iterações
- **Frontend `api.ts`:** Eventos SSE: `contractStart`, `itemProgress`, `cancelled`. Aceita `AbortSignal`
- **Frontend `ImportContext.tsx`:** Adiciona `contractRef`, `contractCurrent`, `contractTotal`, `itemCurrent`, `cancelImport()`
- **Frontend `ImportSection.tsx`:** Remove barra de progresso (vai pra sidebar). Usa `AbortController` + `signal`
- **Frontend `Sidebar.tsx`:** Bloco completo: contratos bar, itens bar, ref, botão Cancelar (vermelho outline)
- **Testes:** 28 backend + 8 frontend passando
- **Commit:** (pendente)

## CLI / Dev
