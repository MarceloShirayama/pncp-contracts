import { ContratoRepository } from '../../domain/repositories/contrato-repository';
import { ItemRepository } from '../../domain/repositories/item-repository';
import { PrismaOrgaoRepository } from '../../infrastructure/database/repositories/prisma-orgao-repository';
import { PrismaUnidadeOrgaoRepository } from '../../infrastructure/database/repositories/prisma-unidade-orgao-repository';
import { ExcelExporter } from '../../infrastructure/export/excel-exporter';

export class ExportToXlsxUseCase {
  constructor(
    private readonly contratoRepo: ContratoRepository,
    private readonly itemRepo: ItemRepository,
    private readonly orgaoRepo: PrismaOrgaoRepository,
    private readonly unidadeRepo: PrismaUnidadeOrgaoRepository,
    private readonly exporter: ExcelExporter,
  ) {}

  async execute(ano?: number): Promise<Buffer> {
    const contratos = ano
      ? (await this.contratoRepo.findWithFilters({ ano })).data
      : await this.contratoRepo.findAll();

    const contratoRows = [];
    const itemRows = [];

    for (const c of contratos) {
      const unidade = await this.unidadeRepo.findByOrgaoAndCodigo(c.unidadeId, '');
      const orgao = unidade ? await this.orgaoRepo.findByCnpj('') : null;

      contratoRows.push({
        id: c.id,
        orgaoCnpj: '',
        orgaoRazaoSocial: '',
        unidadeNome: '',
        uf: '',
        municipio: '',
        anoCompra: c.anoCompra,
        sequencialCompra: c.sequencialCompra,
        numeroCompra: c.numeroCompra ?? '',
        modalidadeNome: c.modalidadeNome,
        modoDisputaNome: c.modoDisputaNome,
        registroDePreco: c.registroDePreco,
        dataPublicacaoPncp: c.dataPublicacaoPncp ?? '',
        dataAberturaProposta: c.dataAberturaProposta ?? '',
        dataEncerramentoProposta: c.dataEncerramentoProposta,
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
