import type { ContratoRepository } from '../../domain/repositories/contrato-repository';
import type { ItemRepository } from '../../domain/repositories/item-repository';
import type { OrgaoRepository } from '../../domain/repositories/orgao-repository';
import type { UnidadeOrgaoRepository } from '../../domain/repositories/unidade-orgao-repository';
import type { ExcelExporter } from '../../infrastructure/export/excel-exporter';

export class ExportToXlsxUseCase {
  constructor(
    private readonly contratoRepo: ContratoRepository,
    private readonly itemRepo: ItemRepository,
    private readonly orgaoRepo: OrgaoRepository,
    private readonly unidadeRepo: UnidadeOrgaoRepository,
    private readonly exporter: ExcelExporter,
  ) {}

  async execute(ano?: number): Promise<Buffer> {
    const contratos = ano ? (await this.contratoRepo.findWithFilters({ ano })).data : await this.contratoRepo.findAll();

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
