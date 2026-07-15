import type { ContratoFilters, ContratoRepository } from '../../domain/repositories/contrato-repository';
import type { FornecedorRepository } from '../../domain/repositories/fornecedor-repository';
import type { ItemRepository } from '../../domain/repositories/item-repository';
import type { OrgaoRepository } from '../../domain/repositories/orgao-repository';
import type { UnidadeOrgaoRepository } from '../../domain/repositories/unidade-orgao-repository';
import type { ExcelExporter, ItemExportRow } from '../../infrastructure/export/excel-exporter';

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
    private readonly fornecedorRepo: FornecedorRepository,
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

    const rows: ItemExportRow[] = [];

    for (const c of contratos) {
      const unidade = await this.unidadeRepo.findById(c.unidadeId);
      const orgao = unidade ? await this.orgaoRepo.findById(unidade.orgaoId) : null;

      const itens = await this.itemRepo.findByContrato(c.id);

      for (const i of itens) {
        const fornecedor = i.fornecedorId ? await this.fornecedorRepo.findById(i.fornecedorId) : null;
        rows.push({
          orgao: orgao?.razaoSocial ?? '',
          unidade: unidade?.nomeUnidade ?? '',
          municipioUf: `${unidade?.municipioNome ?? ''}/${unidade?.ufSigla ?? ''}`,
          dataPublicacao: c.dataPublicacaoPncp ?? '',
          dataEncerramento: c.dataEncerramentoProposta ?? '',
          modalidade: c.modalidadeNome,
          srp: c.registroDePreco,
          item: i.item,
          descricao: i.descricao,
          quantidade: i.quantidade,
          unidadeMedida: i.unidadeMedida,
          valorUnitarioEstimado: i.valorUnitarioEstimado,
          valorTotal: i.valorTotal,
          valorUnitarioHomologado: i.valorUnitarioHomologado,
          cnpjFornecedor: fornecedor?.ni ?? '',
          razaoSocialFornecedor: fornecedor?.razaoSocial ?? '',
          observacao: i.observacoes ?? '',
        });
      }
    }

    return this.exporter.export(rows);
  }
}
