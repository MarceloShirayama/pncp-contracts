import { Fornecedor } from '../../domain/entities/fornecedor';
import { Item, type StatusCompra } from '../../domain/entities/item';
import type { ContratoEncerrado } from '../../domain/repositories/contrato-repository';
import type { ContratoRepository } from '../../domain/repositories/contrato-repository';
import type { FornecedorRepository } from '../../domain/repositories/fornecedor-repository';
import type { ItemRepository } from '../../domain/repositories/item-repository';
import type { PncpApiClient } from '../../infrastructure/http/pncp-api-client';

interface CheckResult {
  totalContratosVerificados: number;
  totalItensVerificados: number;
  totalItensAtualizados: number;
  totalItensMeuCnpj: number;
  erros: string[];
}

export interface CheckProgress {
  onTotal(total: number): void;
  onContractStart(ref: string, current: number, total: number): void;
  onItemProgress(current: number): void;
  onError(error: string): void;
}

export class CheckItemResultadosUseCase {
  constructor(
    private readonly contratoRepo: ContratoRepository,
    private readonly itemRepo: ItemRepository,
    private readonly fornecedorRepo: FornecedorRepository,
    private readonly apiClient: PncpApiClient,
  ) {}

  async execute(progress?: CheckProgress, shouldAbort?: () => boolean): Promise<CheckResult> {
    const erros: string[] = [];
    let totalItensVerificados = 0;
    let totalItensAtualizados = 0;
    let totalItensMeuCnpj = 0;

    const meuCnpj = (process.env.MINHA_EMPRESA_CNPJ || '').replace(/\D/g, '');

    const encerrados: ContratoEncerrado[] = await this.contratoRepo.findEncerrados();
    progress?.onTotal(encerrados.length);

    for (let i = 0; i < encerrados.length; i++) {
      const c = encerrados[i];
      if (shouldAbort?.()) break;
      const ref = `${c.orgaoCnpj}/${c.anoCompra}/${c.sequencialCompra}`;
      progress?.onContractStart(ref, i + 1, encerrados.length);
      try {
        const itens = await this.itemRepo.findByContrato(c.contratoId);
        const itensSemResultado = itens.filter((i) => i.statusCompra === 'NAO_PARTICIPAMOS' && !i.fornecedorId);

        for (const item of itensSemResultado) {
          totalItensVerificados++;
          progress?.onItemProgress(totalItensVerificados);
          try {
            const resultados = await this.apiClient.fetchResultadosItem(
              c.orgaoCnpj,
              c.anoCompra,
              c.sequencialCompra,
              item.item,
            );

            if (resultados.length > 0) {
              const r = resultados[0];
              const niLimpo = (r.niFornecedor || '').replace(/\D/g, '');
              const ehMeuCnpj = meuCnpj.length > 0 && niLimpo === meuCnpj;
              const novoStatus: StatusCompra = ehMeuCnpj ? 'HOMOLOGADO' : 'NAO_GANHAMOS';
              const valorTotalHomologado = r.quantidadeHomologada * r.valorUnitarioHomologado;

              let fornecedor: Fornecedor | null = null;
              if (niLimpo) {
                fornecedor = await this.fornecedorRepo.findByNi(niLimpo);
                if (!fornecedor) {
                  fornecedor = await this.fornecedorRepo.save(
                    new Fornecedor(0, niLimpo, r.nomeRazaoSocialFornecedor, new Date(), new Date()),
                  );
                }
              }

              const updated = new Item(
                item.id,
                item.contratoId,
                item.item,
                item.descricao,
                item.quantidade,
                item.unidadeMedida,
                item.valorUnitarioEstimado,
                item.valorTotal,
                item.valorContratado,
                item.observacoes,
                item.dataEmpenho,
                item.numeroEmpenho,
                item.dataEntrega,
                item.dataPagamento,
                item.dataPrevisaoPagamento,
                item.numeroNfVenda,
                item.valorUnitarioHomologado,
                valorTotalHomologado,
                novoStatus,
                fornecedor?.id ?? null,
              );
              await this.itemRepo.update(updated);
              totalItensAtualizados++;
              if (ehMeuCnpj) totalItensMeuCnpj++;
            }
          } catch (err) {
            const ref = `${c.orgaoCnpj}/${c.anoCompra}/${c.sequencialCompra}/${item.item}`;
            erros.push(`Erro ao verificar resultado item ${ref}: ${err instanceof Error ? err.message : String(err)}`);
          }
        }
      } catch (err) {
        erros.push(`Erro ao verificar contrato ${c.contratoId}: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    return {
      totalContratosVerificados: encerrados.length,
      totalItensVerificados,
      totalItensAtualizados,
      totalItensMeuCnpj,
      erros,
    };
  }
}
