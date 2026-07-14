const BASE_URL = process.env.PNCP_INTEGRATION_URL || 'https://pncp.gov.br/api/consulta';

interface PncpOrgaoEntidade {
  cnpj: string;
  razaoSocial: string;
  poderId: number;
  esferaId: number;
}

interface PncpUnidadeOrgao {
  codigoUnidade: string;
  nomeUnidade: string;
  municipioNome: string;
  ufSigla: string;
  ufNome: string;
  codigoIbge: string;
}

export interface PncpContratacaoItem {
  numeroControlePNCP: string;
  anoCompra: number;
  sequencialCompra: number;
  numeroCompra: string;
  modalidadeNome: string;
  modoDisputaNome: string;
  srp: boolean;
  dataPublicacaoPncp: string;
  dataAberturaProposta: string;
  dataEncerramentoProposta: string;
  objetoCompra: string;
  processo: string;
  valorTotalEstimado: number;
  valorTotalHomologado: number;
  orgaoEntidade: PncpOrgaoEntidade;
  unidadeOrgao: PncpUnidadeOrgao;
}

interface PncpPageResponse {
  data: PncpContratacaoItem[];
  totalPaginas: number;
  pagina: number;
}

export interface PncpItemDto {
  numeroItem: number;
  descricao: string;
  quantidade: number;
  unidadeMedida: string;
  valorUnitarioEstimado: number;
  valorTotal: number;
  valorContratado?: number;
  observacoes?: string;
  dataEmpenho?: string;
  numeroEmpenho?: string;
  dataEntrega?: string;
  dataPagamento?: string;
  dataPrevisaoPagamento?: string;
  numeroNfVenda?: string;
  temResultado?: boolean;
}

export interface PncpResultadoDto {
  niFornecedor: string;
  nomeRazaoSocialFornecedor: string;
  quantidadeHomologada: number;
  valorUnitarioHomologado: number;
}

export interface FetchParams {
  dataInicial: string;
  dataFinal: string;
  codigoModalidadeContratacao: number;
  codigoModoDisputa?: number;
  uf?: string;
  codigoMunicipioIbge?: string;
  cnpj?: string;
  codigoUnidadeAdministrativa?: string;
  pagina: number;
  tamanhoPagina?: number;
}

/** Normaliza data YYYY-MM-DD → YYYYMMDD (formato que PNCP exige) */
function normalizarData(data: string): string {
  return data.replace(/-/g, '');
}

export class PncpApiClient {
  async fetchContratacoes(params: FetchParams): Promise<PncpPageResponse> {
    const query = new URLSearchParams();
    query.set('dataInicial', normalizarData(params.dataInicial));
    query.set('dataFinal', normalizarData(params.dataFinal));
    query.set('codigoModalidadeContratacao', String(params.codigoModalidadeContratacao));
    query.set('pagina', String(params.pagina));
    if (params.codigoModoDisputa) query.set('codigoModoDisputa', String(params.codigoModoDisputa));
    if (params.uf) query.set('uf', params.uf);
    if (params.codigoMunicipioIbge) query.set('codigoMunicipioIbge', params.codigoMunicipioIbge);
    if (params.cnpj) query.set('cnpj', params.cnpj);
    if (params.codigoUnidadeAdministrativa) query.set('codigoUnidadeAdministrativa', params.codigoUnidadeAdministrativa);
    if (params.tamanhoPagina) query.set('tamanhoPagina', String(params.tamanhoPagina));

    const url = `${BASE_URL}/v1/contratacoes/publicacao?${query.toString()}`;
    const response = await fetch(url);
    if (!response.ok) {
      const body = await response.text().catch(() => '');
      throw new Error(`Falha ao buscar contratacoes: ${response.status} — URL: ${url} — Body: ${body.slice(0, 500)}`);
    }
    return response.json() as Promise<PncpPageResponse>;
  }

  async fetchItensContratacao(cnpj: string, ano: number, sequencial: number): Promise<PncpItemDto[]> {
    const url = `${BASE_URL}/v1/orgaos/${cnpj}/compras/${ano}/${sequencial}/itens`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Falha ao buscar itens: ${response.status} ${response.statusText}`);
    }
    return response.json() as Promise<PncpItemDto[]>;
  }

  async fetchResultadosItem(
    cnpj: string, ano: number, sequencial: number, numeroItem: number,
  ): Promise<PncpResultadoDto[]> {
    const url = `${BASE_URL}/v1/orgaos/${cnpj}/compras/${ano}/${sequencial}/itens/${numeroItem}/resultados`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Falha ao buscar resultados: ${response.status} ${response.statusText}`);
    }
    return response.json() as Promise<PncpResultadoDto[]>;
  }
}
