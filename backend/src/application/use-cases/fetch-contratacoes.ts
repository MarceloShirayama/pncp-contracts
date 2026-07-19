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
  onContractStart(ref: string, contractCurrent: number, contractTotal: number): void;
  onContractProgress(current: number): void;
  onItemProgress(itemCurrent: number): void;
  onError(error: string): void;
}

interface FetchInput {
  dataInicial: string;
  dataFinal: string;
  codigoModalidadeContratacao: number;
  uf?: string;
  srp?: string;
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

  async execute(input: FetchInput, progress?: FetchProgress, shouldAbort?: () => boolean): Promise<FetchResult> {
    const erros: string[] = [];
    let totalContratos = 0;
    let totalIgnorados = 0;
    let paginaAtual = input.paginaInicial ?? 1;
    const tamanhoPagina = input.tamanhoPagina ?? 50;
    let totalPaginas = 1;

    while (paginaAtual <= totalPaginas) {
      if (shouldAbort?.()) throw new Error('Importação cancelada pelo usuário');

      const params: FetchParams = {
        dataInicial: input.dataInicial,
        dataFinal: input.dataFinal,
        codigoModalidadeContratacao: input.codigoModalidadeContratacao,
        pagina: paginaAtual,
        tamanhoPagina,
      };
      if (input.uf) params.uf = input.uf;

      let pageResult: PncpPageResponse;
      try {
        pageResult = await this.apiClient.fetchContratacoes(params, shouldAbort);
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
        if (shouldAbort?.()) throw new Error('Importação cancelada pelo usuário');

        // Valida antes de processar — evita fetch de itens e progress tracking desnecessários
        if (item.dataEncerramentoProposta === null || item.dataEncerramentoProposta === undefined) {
          totalIgnorados++;
          continue;
        }
        if (item.dataPublicacaoPncp !== null && item.dataEncerramentoProposta < item.dataPublicacaoPncp) {
          totalIgnorados++;
          continue;
        }

        // Filtro Registro de Preços (aplicado localmente — API PNCP não filtra por srp)
        if (input.srp) {
          const srpValor = String(item.srp) === 'true' ? 'Sim' : 'Nao';
          if (srpValor !== input.srp) {
            totalIgnorados++;
            continue;
          }
        }

        try {
          const total = pageResult.totalRegistros;
          const ref = `${item.orgaoEntidade.cnpj}/${item.anoCompra}/${item.sequencialCompra}`;
          progress?.onContractStart(ref, totalContratos + 1, total);

          await this.processItem(item, progress?.onItemProgress, shouldAbort);
          totalContratos++;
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

  private async processItem(
    item: PncpContratacaoItem,
    onItemProgress?: (itemCurrent: number) => void,
    shouldAbort?: () => boolean,
  ): Promise<void> {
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
        onItemProgress,
        shouldAbort,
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
          itemDto.temResultado ? itemDto.valorTotal : null,
          itemDto.informacaoComplementar ?? null,
          null,
          null,
          null,
          null,
          null,
          null,
          0,
          0,
          'NAO_PARTICIPAMOS',
          null,
        ),
      );
    }
  }
}
