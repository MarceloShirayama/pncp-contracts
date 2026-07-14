# 6.3. Serviço Consultar Contratações por Data de Publicação

Serviço que permite consultar contratações publicadas no PNCP por um período informado. Junto à data inicial e data final informadas deverá ser informado o código da Modalidade da Contratação. Opcionalmente poderá ser informado código do Modo de Disputa da Contratação, código do IBGE do Município, sigla da Unidade Federativa da Unidade Administrativa do Órgão, CNPJ do Órgão/Entidade, código da Unidade Administrativa do Órgão/Entidade ou código de identificação do Usuário (Sistema de Contratações Públicas que publicou a Contratação) para refinar a consulta.

## Detalhes da Requisição

| Endpoint | Método HTTP | Exemplo de Payload |
|---|---|---|
| `/v1/contratacoes/publicacao` | `GET` | Não se aplica |

### Exemplo Requisição (cURL)

```bash
curl -k '${OPEN_DATA_URL}/v1/contratacoes/publicacao?dataInicial=20230801&dataFinal=20230802&codigoModalidadeContratacao=8&uf=DF&codigoMunicipioIbge=5300108&cnpj=00059311000126&codigoUnidadeAdministrativa=194035&idUsuario=3&pagina=1' -H 'accept: */*'
```
## Dados de Entrada
Nota: Dados a serem enviados no cabeçalho da requisição.
Dados de Entrada
| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| dataInicial | Data | Sim | Data inicial do período a ser consultado no formato AAAAMMDD. |
| dataFinal | Data | Sim | Data final do período a ser consultado no formato AAAAMMDD. |
| codigoModalidadeContratacao | Inteiro | Sim | Código da tabela de domínio referente a Modalidade da Contratação. |
| codigoModoDisputa | Inteiro | Não | Código da tabela de domínio referente a Modo de Disputa. |
| uf | String | Não | Sigla da Unidade Federativa referente à Unidade Administrativa do órgão. |
| codigoMunicipioIbge | String | Não | Código IBGE do Município da Unidade Administrativa. |
| cnpj | String | Não | CNPJ do órgão originário da contratação (proprietário da contratação). |
| codigoUnidadeAdministrativa | String | Não | Código da Unidade Administrativa do Órgão originário da contratação. |
| idUsuario | Inteiro | Não | Identificador do sistema usuário (Sistema de Contratações Públicas) que publicou a contratação. |
| pagina | Inteiro | Sim | Número da página que se deseja obter os dados. |
| tamanhoPagina | Inteiro | Não | Por padrão cada página contém no máximo 50 registros. Pode ser ajustado (até o limite de 500) para tornar a entrega de dados mais rápida. |

## Dados de Retorno
| Id | Campo | Tipo | Descrição |
| --- | --- | --- | --- |
| 1 | numeroControlePNCP | String | Número de Controle PNCP da Contratação (id Contratação PNCP). |
| 2 | numeroCompra | Texto (50) | Número da Contratação no sistema de origem. |
| 3 | anoCompra | Inteiro | Ano da Contratação. |
| 4 | processo | Texto (50) | Número do processo de Contratação no sistema de origem. |
| 5 | tipoInstrumentoConvocatorioId | Inteiro | Código do instrumento convocatório da Contratação. |
| 6 | tipoInstrumentoConvocatorioNome | String | Nome do instrumento convocatório da Contratação. |
| 7 | modalidadeId | Inteiro | Código da Modalidade referente à Contratação. |
| 8 | modalidadeNome | String | Modalidade referente à Contratação. |
| 9 | modoDisputaId | Inteiro | Código do modo de disputa referente à Contratação. |
| 10 | modoDisputaNome | String | Modo de disputa referente à Contratação. |
| 11 | situacaoCompraId | Inteiro | Código da situação da Contratação. |
| 12 | situacaoCompraNome | Inteiro | Situação da Contratação. |
| 13 | objetoCompra | Texto (5120) | Descrição do Objeto referente à Contratação. |
| 14 | informacaoComplementar | Texto (5120) | Informação Complementar do objeto referente à Contratação. |
| 15 | srp | Boleano | Identifica se a compra trata-se de um SRP (Sistema de registro de preços). |
| 16 | amparoLegal | Object | Dados do amparo legal. |
| 16.1 | codigo | Inteiro | Código do Amparo Legal. |
| 16.2 | nome | String | Nome do Amparo Legal. |
| 16.3 | descricao | String | Descrição do Amparo legal. |
| 17 | valorTotalEstimado | Decimal | Valor total estimado da Contratação. Precisão de até 4 dígitos decimais. Retornará 0 se orcamentoSigiloso for true e o item não possuir resultado. |
| 18 | valorTotalHomologado | Decimal | Valor total homologado com base nos resultados incluídos. Precisão de até 4 dígitos decimais. |
| 19 | dataAberturaProposta | Data e Hora | Data de abertura do recebimento de propostas (horário de Brasília). |
| 20 | dataEncerramentoProposta | Data e Hora | Data de encerramento do recebimento de propostas (horário de Brasília). |
| 21 | dataPublicacaoPncp | Data | Data da publicação da Contratação no PNCP. |
| 22 | dataInclusao | Data | Data da inclusão do registro da Contratação no PNCP. |
| 23 | dataAtualizacao | Data | Data da última atualização do registro da Contratação. |
| 24 | sequencialCompra | Inteiro | Sequencial da Contratação no PNCP. |
| 25 | orgaoEntidade | Object | Dados do Órgão/Entidade. |
| 25.1 | cnpj | String | CNPJ do Órgão referente à Contratação. |
| 25.2 | razaosocial | String | Razão social do Órgão referente à Contratação. |
| 25.3 | poderId | String | Código do poder (L - Legislativo; E - Executivo; J - Judiciário). |
| 25.4 | esferaId | String | Código da esfera (F - Federal; E - Estadual; M - Municipal; D - Distrital). |
| 26 | unidadeOrgao | Object | Dados da Unidade Administrativa. |
| 26.1 | codigoUnidade | String | Código da Unidade Administrativa pertencente ao Órgão. |
| 26.2 | nomeUnidade | String | Nome da Unidade Administrativa pertencente ao Órgão. |
| 26.3 | codigoIbge | Inteiro | Código IBGE do município. |
| 26.4 | municipioNome | String | Nome do município. |
| 26.5 | ufSigla | String | Sigla da unidade federativa do município. |
| 26.6 | ufNome | String | Nome da unidade federativa do município. |
| 27 | orgaoSubRogado | Object | Dados do Órgão/Entidade subrogado. |
| 27.1 | cnpj | String | CNPJ do Órgão subrogado. |
| 27.2 | razaosocial | String | Razão social do Órgão subrogado. |
| 27.3 | poderId | String | Código do poder do Órgão subrogado. |
| 27.4 | esferaId | String | Código da esfera do Órgão subrogado. |
| 28 | unidadeSubRogada | Object | Dados da Unidade Administrativa do Órgão subrogado. |
| 28.1 | codigoUnidade | String | Código da Unidade Administrativa do Órgão subrogado. |
| 28.2 | nomeUnidade | String | Nome da Unidade Administrativa do Órgão subrogado. |
| 28.3 | codigoIbge | Inteiro | Código IBGE do município do Órgão subrogado. |
| 28.4 | municipioNome | String | Nome do município do Órgão subrogado. |
| 28.5 | ufSigla | String | Sigla da UF do município do Órgão subrogado. |
| 28.6 | ufNome | String | Nome da UF do município do Órgão subrogado. |
| 29 | usuarioNome | String | Nome do Usuário/Sistema que enviou a Contratação. |
| 30 | linkSistemaOrigem | String | URL para página/portal do sistema de origem para recebimento de propostas. |
| 31 | justificativaPresencial | String | Justificativa pela escolha da modalidade presencial. |

## Códigos de Retorno
| Código HTTP | Mensagem | Tipo |
| --- | --- | --- |
| 200 | OK | Sucesso |
| 204 | No Content | Sucesso |
| 400 | Bad Request | Erro |
| 422 | Unprocessable Entity | Erro |
| 500 | Internal Server Error | Erro |


## Interfaces que representam o payload de retorno deste endpoint da API
**Nota**: A interface abaixo foi simplificada e contém apenas os campos mapeados e que provavelmente serão utilizados pela nossa aplicação.
```typescript
export type UnidadeOrgao = {
  ufNome: string
  codigoUnidade: string
  nomeUnidade: string
  ufSigla: string
  municipioNome: string
  codigoIbge: string
}

export type OrgaoEntidade = {
  cnpj: string
  razaoSocial: string
  poderId: string
  esferaId: string
}

export type DataItem = {
  unidadeOrgao: UnidadeOrgao
  dataAberturaProposta: string | null
  dataEncerramentoProposta: string | null
  processo: string
  objetoCompra: string
  valorTotalHomologado: number | null
  srp: boolean
  orgaoEntidade: OrgaoEntidade
  anoCompra: number
  sequencialCompra: number
  dataInclusao: string
  dataPublicacaoPncp: string
  dataAtualizacao: string
  numeroCompra: string
  numeroControlePNCP: string
  dataAtualizacaoGlobal: string
  modoDisputaId: number
  modalidadeId: number
  valorTotalEstimado: number
  modalidadeNome: string
  modoDisputaNome: string
  tipoInstrumentoConvocatorioCodigo: number
  tipoInstrumentoConvocatorioNome: string
  situacaoCompraId: number
  situacaoCompraNome: string
  usuarioNome: string
}

export type Root = {
  data: DataItem[]
  totalRegistros: number
  totalPaginas: number
  numeroPagina: number
  paginasRestantes: number
  empty: boolean
}
```
