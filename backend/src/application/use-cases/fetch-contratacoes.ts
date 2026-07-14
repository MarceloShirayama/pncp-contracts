import { Contrato } from '../../domain/entities/contrato';
import { Item } from '../../domain/entities/item';
import { Orgao } from '../../domain/entities/orgao';
import { UnidadeOrgao } from '../../domain/entities/unidade-orgao';
import type { ContratoRepository } from '../../domain/repositories/contrato-repository';
import type { ItemRepository } from '../../domain/repositories/item-repository';
import type { OrgaoRepository } from '../../domain/repositories/orgao-repository';
import type { UnidadeOrgaoRepository } from '../../domain/repositories/unidade-orgao-repository';
import type {
  FetchParams,
  PncpApiClient,
  PncpContratacaoItem,
  PncpItemDto,
  PncpPageResponse,
} from '../../infrastructure/http/pncp-api-client';

export interface FetchProgress {
  onTotal(totalRegistros: number): void;
  onContractProgress(current: number): void;
  onError(error: string): void;
}

interface FetchInput {
  dataInicial: string;
  dataFinal: string;
  codigoModalidadeContratacao: number;
  cnpj?: string;
  codigoUnidade?: string;
  uf?: string;
  codigoModoDisputa?: number;
  paginaInicial?: number;
  tamanhoPagina?: number;
}

interface FetchResult {
  totalContratos: number;
  totalIgnorados: number;
  paginasProcessadas: number;
  erros: string[];
}

export class FetchContratacoesUseCase {
  constructor(
    private readonly orgaoRepo: OrgaoRepository,
    private readonly unidadeRepo: UnidadeOrgaoRepository,
    private readonly contratoRepo: ContratoRepository,
    private readonly itemRepo: ItemRepository,
    private readonly apiClient: PncpApiClient,
  ) {}

  async execute(input: FetchInput, progress?: FetchProgress): Promise<FetchResult> {
    const erros: string[] = [];
    let totalContratos = 0;
    let totalIgnorados = 0;
    let paginaAtual = input.paginaInicial ?? 1;
    const tamanhoPagina = input.tamanhoPagina ?? 50;
    let totalPaginas = 1;

    while (paginaAtual <= totalPaginas) {
      const params: FetchParams = {
        dataInicial: input.dataInicial,
        dataFinal: input.dataFinal,
        codigoModalidadeContratacao: input.codigoModalidadeContratacao,
        pagina: paginaAtual,
        tamanhoPagina,
      };
      if (input.cnpj) params.cnpj = input.cnpj;
      if (input.codigoUnidade) params.codigoUnidadeAdministrativa = input.codigoUnidade;
      if (input.uf) params.uf = input.uf;
      if (input.codigoModoDisputa) params.codigoModoDisputa = input.codigoModoDisputa;

      let pageResult: PncpPageResponse;
      try {
        pageResult = await this.apiClient.fetchContratacoes(params);
      } catch (err) {
        const msg = `Erro na pagina ${paginaAtual}: ${err instanceof Error ? err.message : String(err)}`;
        erros.push(msg);
        progress?.onError(msg);
        break;
      }

      totalPaginas = pageResult.totalPaginas;

      if (paginaAtual === 1) {
        progress?.onTotal(pageResult.totalRegistros);
      }

      for (const item of pageResult.data) {
        try {
          const imported = await this.processItem(item);
          if (imported) {
            totalContratos++;
          } else {
            totalIgnorados++;
          }
          progress?.onContractProgress(totalContratos);
        } catch (err) {
          const ref = `${item.orgaoEntidade.cnpj}/${item.anoCompra}/${item.sequencialCompra}`;
          const msg = `Erro ao processar ${ref}: ${err instanceof Error ? err.message : String(err)}`;
          erros.push(msg);
          progress?.onError(msg);
        }
      }

      paginaAtual++;
    }

    return { totalContratos, totalIgnorados, paginasProcessadas: paginaAtual - 1, erros };
  }

  private async processItem(item: PncpContratacaoItem): Promise<boolean> {
    if (item.dataEncerramentoProposta === null || item.dataEncerramentoProposta === undefined) {
      return false;
    }
    if (item.dataPublicacaoPncp !== null && item.dataEncerramentoProposta < item.dataPublicacaoPncp) {
      return false;
    }

    const orgao = await this.orgaoRepo.save(
      new Orgao(
        0,
        item.orgaoEntidade.cnpj,
        item.orgaoEntidade.razaoSocial,
        String(item.orgaoEntidade.poderId),
        String(item.orgaoEntidade.esferaId),
      ),
    );

    const unidade = await this.unidadeRepo.save(
      new UnidadeOrgao(
        0,
        orgao.id,
        item.unidadeOrgao.codigoUnidade,
        item.unidadeOrgao.nomeUnidade,
        item.unidadeOrgao.municipioNome,
        item.unidadeOrgao.ufSigla,
        item.unidadeOrgao.ufNome,
        item.unidadeOrgao.codigoIbge,
      ),
    );

    const srp = String(item.srp) === 'true' ? 'Sim' : 'Nao';
    const contrato = await this.contratoRepo.save(
      new Contrato(
        0,
        unidade.id,
        unidade.codigoUnidade,
        unidade.nomeUnidade,
        '',
        '',
        item.anoCompra,
        item.sequencialCompra,
        item.numeroCompra,
        item.modalidadeNome,
        item.modoDisputaNome,
        srp,
        item.dataPublicacaoPncp,
        item.dataAberturaProposta,
        item.dataEncerramentoProposta,
      ),
    );

    let itensApi: PncpItemDto[] = [];
    try {
      itensApi = await this.apiClient.fetchItensContratacao(
        item.orgaoEntidade.cnpj,
        item.anoCompra,
        item.sequencialCompra,
      );
    } catch (err) {
      // 404 significa que a contratacao nao possui itens no endpoint — prossegue sem itens
      if (err instanceof Error && err.message.includes('404')) {
        itensApi = [];
      } else {
        throw err;
      }
    }

    for (const itemDto of itensApi) {
      await this.itemRepo.save(
        new Item(
          0,
          contrato.id,
          itemDto.numeroItem,
          itemDto.descricao,
          itemDto.quantidade,
          itemDto.unidadeMedida,
          itemDto.valorUnitarioEstimado,
          itemDto.valorTotal,
          itemDto.valorContratado ?? null,
          itemDto.observacoes ?? null,
          itemDto.dataEmpenho ?? null,
          itemDto.numeroEmpenho ?? null,
          itemDto.dataEntrega ?? null,
          itemDto.dataPagamento ?? null,
          itemDto.dataPrevisaoPagamento ?? null,
          itemDto.numeroNfVenda ?? null,
          null,
          null,
          0,
          0,
          'NAO_PARTICIPAMOS',
        ),
      );
    }

    return true;
  }
}
