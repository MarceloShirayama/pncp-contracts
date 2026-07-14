import ExcelJS from 'exceljs';

interface ContratoRow {
  id: number;
  orgaoCnpj: string;
  orgaoRazaoSocial: string;
  unidadeNome: string;
  uf: string;
  municipio: string;
  anoCompra: number;
  sequencialCompra: number;
  numeroCompra: string;
  modalidadeNome: string;
  modoDisputaNome: string;
  registroDePreco: string;
  dataPublicacaoPncp: string | null;
  dataAberturaProposta: string | null;
  dataEncerramentoProposta: string | null;
}

interface ItemRow {
  contratoId: number;
  item: number;
  descricao: string;
  quantidade: number;
  unidadeMedida: string;
  valorUnitarioEstimado: number;
  valorTotal: number;
  valorContratado: string;
  razaoSocialFornecedorHomologado: string;
  niFornecedorHomologado: string;
  valorUnitarioHomologado: number;
  valorTotalHomologado: number;
  statusCompra: string;
}

export class ExcelExporter {
  async export(
    contratos: ContratoRow[],
    itens: ItemRow[],
  ): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();

    const sheetContratos = workbook.addWorksheet('Contratos');
    sheetContratos.columns = [
      { header: 'ID', key: 'id', width: 8 },
      { header: 'CNPJ Órgão', key: 'orgaoCnpj', width: 18 },
      { header: 'Órgão', key: 'orgaoRazaoSocial', width: 40 },
      { header: 'Unidade', key: 'unidadeNome', width: 40 },
      { header: 'UF', key: 'uf', width: 4 },
      { header: 'Município', key: 'municipio', width: 28 },
      { header: 'Ano', key: 'anoCompra', width: 6 },
      { header: 'Sequencial', key: 'sequencialCompra', width: 10 },
      { header: 'Nº Compra', key: 'numeroCompra', width: 20 },
      { header: 'Modalidade', key: 'modalidadeNome', width: 30 },
      { header: 'Modo Disputa', key: 'modoDisputaNome', width: 24 },
      { header: 'SRP', key: 'registroDePreco', width: 6 },
      { header: 'Publicação', key: 'dataPublicacaoPncp', width: 14 },
      { header: 'Abertura', key: 'dataAberturaProposta', width: 14 },
      { header: 'Encerramento', key: 'dataEncerramentoProposta', width: 14 },
    ];

    for (const c of contratos) {
      sheetContratos.addRow(c);
    }
    sheetContratos.getRow(1).font = { bold: true };

    const sheetItens = workbook.addWorksheet('Itens');
    sheetItens.columns = [
      { header: 'Contrato ID', key: 'contratoId', width: 10 },
      { header: 'Item', key: 'item', width: 6 },
      { header: 'Descrição', key: 'descricao', width: 60 },
      { header: 'Quantidade', key: 'quantidade', width: 12 },
      { header: 'Unidade', key: 'unidadeMedida', width: 12 },
      { header: 'Valor Unit. Estimado', key: 'valorUnitarioEstimado', width: 18 },
      { header: 'Valor Total', key: 'valorTotal', width: 16 },
      { header: 'Valor Contratado', key: 'valorContratado', width: 16 },
      { header: 'Fornecedor', key: 'razaoSocialFornecedorHomologado', width: 40 },
      { header: 'NI Fornecedor', key: 'niFornecedorHomologado', width: 18 },
      { header: 'Valor Unit. Homologado', key: 'valorUnitarioHomologado', width: 18 },
      { header: 'Valor Total Homologado', key: 'valorTotalHomologado', width: 18 },
      { header: 'Status', key: 'statusCompra', width: 20 },
    ];

    for (const i of itens) {
      sheetItens.addRow(i);
    }
    sheetItens.getRow(1).font = { bold: true };

    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
  }
}
