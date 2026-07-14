import { fetchWithRetry } from './http-client';

const CONSULTA_URL = process.env.PNCP_CONSULTA_URL || 'https://pncp.gov.br/api/consulta';
const API_URL = process.env.PNCP_API_URL || 'https://pncp.gov.br/api/pncp';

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
  dataPublicacaoPncp: string | null;
  dataAberturaProposta: string | null;
  dataEncerramentoProposta: string | null;
  objetoCompra: string;
  processo: string;
  valorTotalEstimado: number;
  valorTotalHomologado: number;
  orgaoEntidade: PncpOrgaoEntidade;
  unidadeOrgao: PncpUnidadeOrgao;
}

export interface PncpPageResponse {
  data: PncpContratacaoItem[];
  totalRegistros: number;
  totalPaginas: number;
  numeroPagina: number;
  paginasRestantes: number;
  empty: boolean;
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

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class PncpApiClient {
  private lastRequestTime = 0;

  private async rateLimit(): Promise<void> {
    const now = Date.now();
    const elapsed = now - this.lastRequestTime;
    if (elapsed < 150) {
      await delay(150 - elapsed);
    }
    this.lastRequestTime = Date.now();
  }

  async fetchContratacoes(params: FetchParams): Promise<PncpPageResponse> {
    await this.rateLimit();
    const query = new URLSearchParams();
    query.set('dataInicial', normalizarData(params.dataInicial));
    query.set('dataFinal', normalizarData(params.dataFinal));
    query.set('codigoModalidadeContratacao', String(params.codigoModalidadeContratacao));
    query.set('pagina', String(params.pagina));
    if (params.codigoModoDisputa) query.set('codigoModoDisputa', String(params.codigoModoDisputa));
    if (params.uf) query.set('uf', params.uf);
    if (params.codigoMunicipioIbge) query.set('codigoMunicipioIbge', params.codigoMunicipioIbge);
    if (params.cnpj) query.set('cnpj', params.cnpj);
    if (params.codigoUnidadeAdministrativa)
      query.set('codigoUnidadeAdministrativa', params.codigoUnidadeAdministrativa);
    if (params.tamanhoPagina) query.set('tamanhoPagina', String(params.tamanhoPagina));

    const url = `${CONSULTA_URL}/v1/contratacoes/publicacao?${query.toString()}`;
    const response = await fetchWithRetry(url);
    if (!response.ok) {
      throw new Error(`Falha ao buscar contratacoes: ${response.status}`);
    }
    return response.json() as Promise<PncpPageResponse>;
  }

  async fetchItensContratacao(cnpj: string, ano: number, sequencial: number): Promise<PncpItemDto[]> {
    await this.rateLimit();
    const url = `${API_URL}/v1/orgaos/${cnpj}/compras/${ano}/${sequencial}/itens`;
    const response = await fetchWithRetry(url);
    if (!response.ok) {
      throw new Error(`Falha ao buscar itens: ${response.status} ${response.statusText}`);
    }
    const text = await response.text();
    if (!text) return [];
    return JSON.parse(text) as PncpItemDto[];
  }

  async fetchResultadosItem(
    cnpj: string,
    ano: number,
    sequencial: number,
    numeroItem: number,
  ): Promise<PncpResultadoDto[]> {
    await this.rateLimit();
    const url = `${API_URL}/v1/orgaos/${cnpj}/compras/${ano}/${sequencial}/itens/${numeroItem}/resultados`;
    const response = await fetchWithRetry(url);
    if (!response.ok) {
      throw new Error(`Falha ao buscar resultados: ${response.status} ${response.statusText}`);
    }
    const text = await response.text();
    if (!text) return [];
    return JSON.parse(text) as PncpResultadoDto[];
  }
}
