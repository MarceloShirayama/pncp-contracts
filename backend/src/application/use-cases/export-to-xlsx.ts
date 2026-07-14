import type { ContratoFilters, ContratoRepository } from '../../domain/repositories/contrato-repository';
import type { ItemRepository } from '../../domain/repositories/item-repository';
import type { OrgaoRepository } from '../../domain/repositories/orgao-repository';
import type { UnidadeOrgaoRepository } from '../../domain/repositories/unidade-orgao-repository';
import type { ExcelExporter } from '../../infrastructure/export/excel-exporter';

export interface ExportFilters {
  ano?: number;
  modalidadeNome?: string;
  dataEncerramentoInicio?: string;
  dataEncerramentoFim?: string;
  dataPublicacaoInicio?: string;
  dataPublicacaoFim?: string;
}

export class ExportToXlsxUseCase {
  constructor(
    private readonly contratoRepo: ContratoRepository,
    private readonly itemRepo: ItemRepository,
    private readonly orgaoRepo: OrgaoRepository,
    private readonly unidadeRepo: UnidadeOrgaoRepository,
    private readonly exporter: ExcelExporter,
  ) {}

  async execute(exportFilters: ExportFilters = {}): Promise<Buffer> {
    const filters: ContratoFilters = {};
    if (exportFilters.ano) filters.ano = exportFilters.ano;
    if (exportFilters.modalidadeNome) filters.modalidadeNome = exportFilters.modalidadeNome;
    if (exportFilters.dataEncerramentoInicio) filters.dataEncerramentoInicio = exportFilters.dataEncerramentoInicio;
    if (exportFilters.dataEncerramentoFim) filters.dataEncerramentoFim = exportFilters.dataEncerramentoFim;
    if (exportFilters.dataPublicacaoInicio) filters.dataPublicacaoInicio = exportFilters.dataPublicacaoInicio;
    if (exportFilters.dataPublicacaoFim) filters.dataPublicacaoFim = exportFilters.dataPublicacaoFim;

    const contratos =
      Object.keys(filters).length > 0
        ? (await this.contratoRepo.findWithFilters({ ...filters, limite: 99999 })).data
        : await this.contratoRepo.findAll();

    const contratoRows = [];
    const itemRows = [];

    for (const c of contratos) {
      const unidade = await this.unidadeRepo.findById(c.unidadeId);
      const orgao = unidade ? await this.orgaoRepo.findById(unidade.orgaoId) : null;

      contratoRows.push({
        id: c.id,
        orgaoCnpj: orgao?.cnpj ?? '',
        orgaoRazaoSocial: orgao?.razaoSocial ?? '',
        unidadeNome: unidade?.nomeUnidade ?? '',
        uf: unidade?.ufSigla ?? '',
        municipio: unidade?.municipioNome ?? '',
        anoCompra: c.anoCompra,
        sequencialCompra: c.sequencialCompra,
        numeroCompra: c.numeroCompra ?? '',
        modalidadeNome: c.modalidadeNome,
        modoDisputaNome: c.modoDisputaNome,
        registroDePreco: c.registroDePreco,
        dataPublicacaoPncp: c.dataPublicacaoPncp ?? '',
        dataAberturaProposta: c.dataAberturaProposta ?? '',
        dataEncerramentoProposta: c.dataEncerramentoProposta ?? '',
      });

      const itens = await this.itemRepo.findByContrato(c.id);
      for (const i of itens) {
        itemRows.push({
          contratoId: c.id,
          item: i.item,
          descricao: i.descricao,
          quantidade: i.quantidade,
          unidadeMedida: i.unidadeMedida,
          valorUnitarioEstimado: i.valorUnitarioEstimado,
          valorTotal: i.valorTotal,
          valorContratado: i.valorContratado?.toFixed(2) ?? '',
          razaoSocialFornecedorHomologado: i.razaoSocialFornecedorHomologado ?? '',
          niFornecedorHomologado: i.niFornecedorHomologado ?? '',
          valorUnitarioHomologado: i.valorUnitarioHomologado,
          valorTotalHomologado: i.valorTotalHomologado,
          statusCompra: i.statusCompra,
        });
      }
    }

    return this.exporter.export(contratoRows, itemRows);
  }
}
