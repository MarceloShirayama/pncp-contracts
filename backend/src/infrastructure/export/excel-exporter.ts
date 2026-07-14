import ExcelJS from 'exceljs';

export interface ItemExportRow {
  orgao: string;
  unidade: string;
  municipioUf: string;
  dataPublicacao: string;
  dataEncerramento: string;
  modalidade: string;
  srp: string;
  item: number;
  descricao: string;
  quantidade: number;
  unidadeMedida: string;
  valorUnitarioEstimado: number;
  valorTotal: number;
  valorUnitarioHomologado: number;
  cnpjFornecedor: string;
  razaoSocialFornecedor: string;
  observacao: string;
}

export class ExcelExporter {
  async export(rows: ItemExportRow[]): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Itens');

    sheet.columns = [
      { header: 'Órgão', key: 'orgao', width: 40 },
      { header: 'Unidade', key: 'unidade', width: 40 },
      { header: 'Município/UF', key: 'municipioUf', width: 30 },
      { header: 'Data Publicação', key: 'dataPublicacao', width: 16 },
      { header: 'Data Encerramento', key: 'dataEncerramento', width: 16 },
      { header: 'Modalidade', key: 'modalidade', width: 24 },
      { header: 'SRP', key: 'srp', width: 6 },
      { header: 'Item', key: 'item', width: 6 },
      { header: 'Descrição', key: 'descricao', width: 60 },
      { header: 'Qtde', key: 'quantidade', width: 10 },
      { header: 'Unid. Medida', key: 'unidadeMedida', width: 14 },
      { header: 'Valor Unit. Estimado', key: 'valorUnitarioEstimado', width: 18 },
      { header: 'Valor Total', key: 'valorTotal', width: 16 },
      { header: 'Valor Unit. Homologado', key: 'valorUnitarioHomologado', width: 18 },
      { header: 'CNPJ Fornecedor', key: 'cnpjFornecedor', width: 20 },
      { header: 'Fornecedor', key: 'razaoSocialFornecedor', width: 40 },
      { header: 'Observação', key: 'observacao', width: 40 },
    ];

    for (const r of rows) {
      sheet.addRow(r);
    }

    sheet.getRow(1).font = { bold: true };

    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
  }
}
