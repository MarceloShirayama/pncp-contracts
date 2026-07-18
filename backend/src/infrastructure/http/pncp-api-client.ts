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
  materialOuServico: string;
  materialOuServicoNome: string;
  quantidade: number;
  unidadeMedida: string;
  valorUnitarioEstimado: number;
  valorTotal: number;
  situacaoCompraItemId: number;
  situacaoCompraItemNome: string;
  criterioJulgamentoId: number;
  criterioJulgamentoNome: string;
  temResultado: boolean;
  orcamentoSigiloso: boolean;
  itemCategoriaId: number;
  itemCategoriaNome: string;
  tipoBeneficioId: number;
  tipoBeneficioNome: string;
  incentivoProdutivoBasico: boolean;
  dataInclusao: string;
  dataAtualizacao: string;
  exigenciaConteudoNacional: boolean;
  ncmNbsCodigo?: string;
  ncmNbsDescricao?: string;
  informacaoComplementar?: string;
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

  async fetchContratacoes(params: FetchParams, shouldAbort?: () => boolean): Promise<PncpPageResponse> {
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
    const response = await fetchWithRetry(url, undefined, 10, shouldAbort);
    if (!response.ok) {
      throw new Error(`Falha ao buscar contratacoes: ${response.status}`);
    }
    return response.json() as Promise<PncpPageResponse>;
  }

  async fetchItensContratacao(
    cnpj: string,
    ano: number,
    sequencial: number,
    onItemProgress?: (itemCurrent: number) => void,
    shouldAbort?: () => boolean,
  ): Promise<PncpItemDto[]> {
    const itens: PncpItemDto[] = [];
    const MAX_ITEMS = 2000;

    for (let numeroItem = 1; numeroItem <= MAX_ITEMS; numeroItem++) {
      if (shouldAbort?.()) throw new Error('Importação cancelada');
      await this.rateLimit();
      const url = `${API_URL}/v1/orgaos/${cnpj}/compras/${ano}/${sequencial}/itens/${numeroItem}`;
      const response = await fetchWithRetry(url, undefined, 10, shouldAbort);

      if (response.status === 404) {
        break;
      }

      if (!response.ok) {
        throw new Error(`Falha ao buscar item ${numeroItem}: ${response.status} ${response.statusText}`);
      }

      const text = await response.text();
      if (!text) {
        continue;
      }

      const item = JSON.parse(text) as PncpItemDto;
      itens.push(item);
      onItemProgress?.(numeroItem);
    }

    if (itens.length === MAX_ITEMS) {
      console.warn(`[PNCP] Atingiu limite de ${MAX_ITEMS} itens para ${cnpj}/${ano}/${sequencial}`);
    }

    return itens;
  }

  async fetchResultadosItem(
    cnpj: string,
    ano: number,
    sequencial: number,
    numeroItem: number,
    shouldAbort?: () => boolean,
  ): Promise<PncpResultadoDto[]> {
    if (shouldAbort?.()) throw new Error('Importação cancelada');
    await this.rateLimit();
    const url = `${API_URL}/v1/orgaos/${cnpj}/compras/${ano}/${sequencial}/itens/${numeroItem}/resultados`;
    const response = await fetchWithRetry(url, undefined, 10, shouldAbort);
    if (!response.ok) {
      throw new Error(`Falha ao buscar resultados: ${response.status} ${response.statusText}`);
    }
    const text = await response.text();
    if (!text) return [];
    return JSON.parse(text) as PncpResultadoDto[];
  }
}
