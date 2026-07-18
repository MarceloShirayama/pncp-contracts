import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Contrato } from '../../domain/entities/contrato';
import { Fornecedor } from '../../domain/entities/fornecedor';
import { Item } from '../../domain/entities/item';
import { Orgao } from '../../domain/entities/orgao';
import { UnidadeOrgao } from '../../domain/entities/unidade-orgao';
import type { ContratoRepository } from '../../domain/repositories/contrato-repository';
import type { FornecedorRepository } from '../../domain/repositories/fornecedor-repository';
import type { ItemRepository } from '../../domain/repositories/item-repository';
import type { OrgaoRepository } from '../../domain/repositories/orgao-repository';
import type { UnidadeOrgaoRepository } from '../../domain/repositories/unidade-orgao-repository';
import type { ExcelExporter, ItemExportRow } from '../../infrastructure/export/excel-exporter';
import { ExportToXlsxUseCase } from './export-to-xlsx';

const mockContrato = new Contrato(
  1, 1, 2024, 1, '001/2024', 'Pregão', 'Eletrônico',
  'Nao', '2024-01-15', '2024-02-01', '2024-02-15',
);

const mockUnidade = new UnidadeOrgao(
  1, 1, '001', 'Unidade Teste', 'Cidade', 'SP', 'São Paulo', '3550308',
);

const mockOrgao = new Orgao(1, '12345678000199', 'Órgão Teste', '1', '1');

const mockItem = new Item(
  1, 1, 1, 'Item teste', 10, 'UN', 100, 1000,
  null, null, null, null, null, null, null, null,
  0, 0, 'NAO_PARTICIPAMOS', null,
);

const mockItemComFornecedor = new Item(
  2, 1, 2, 'Item c/ fornecedor', 5, 'CX', 200, 1000,
  null, null, null, null, null, null, null, null,
  95, 475, 'HOMOLOGADO', 1,
);

const mockFornecedor = new Fornecedor(1, '12345678000199', 'Fornecedor Teste Ltda', new Date(), new Date());

const mockContratoRepo: ContratoRepository = {
  findByUnidadeAndSequencial: vi.fn(),
  save: vi.fn(),
  findWithFilters: vi.fn(),
  findById: vi.fn(),
  findAll: vi.fn(),
  findEncerrados: vi.fn(),
};

const mockItemRepo: ItemRepository = {
  findByContrato: vi.fn(),
  findById: vi.fn(),
  save: vi.fn(),
  update: vi.fn(),
};

const mockFornecedorRepo: FornecedorRepository = {
  findById: vi.fn(),
  findByNi: vi.fn(),
  save: vi.fn(),
  update: vi.fn(),
};

const mockOrgaoRepo: OrgaoRepository = {
  findById: vi.fn(),
  findByCnpj: vi.fn(),
  save: vi.fn(),
};

const mockUnidadeRepo: UnidadeOrgaoRepository = {
  findById: vi.fn(),
  findByOrgaoAndCodigo: vi.fn(),
  save: vi.fn(),
  search: vi.fn(),
};

const mockExporter: ExcelExporter = {
  export: vi.fn(),
};

function makeUseCase(): ExportToXlsxUseCase {
  return new ExportToXlsxUseCase(
    mockContratoRepo as unknown as ContratoRepository,
    mockItemRepo as unknown as ItemRepository,
    mockFornecedorRepo as unknown as FornecedorRepository,
    mockOrgaoRepo as unknown as OrgaoRepository,
    mockUnidadeRepo as unknown as UnidadeOrgaoRepository,
    mockExporter as unknown as ExcelExporter,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('ExportToXlsxUseCase', () => {
  it('should fetch all contracts when no filters and export rows', async () => {
    mockContratoRepo.findAll.mockResolvedValue([mockContrato]);
    mockUnidadeRepo.findById.mockResolvedValue(mockUnidade);
    mockOrgaoRepo.findById.mockResolvedValue(mockOrgao);
    mockItemRepo.findByContrato.mockResolvedValue([mockItem]);
    mockExporter.export.mockResolvedValue(Buffer.from('xlsx'));

    const result = await makeUseCase().execute();

    expect(mockContratoRepo.findAll).toHaveBeenCalled();
    expect(mockContratoRepo.findWithFilters).not.toHaveBeenCalled();
    expect(mockExporter.export).toHaveBeenCalledOnce();
    expect(result).toBeInstanceOf(Buffer);
  });

  it('should use findWithFilters when filters provided', async () => {
    mockContratoRepo.findWithFilters.mockResolvedValue({ data: [mockContrato], total: 1 });
    mockUnidadeRepo.findById.mockResolvedValue(mockUnidade);
    mockOrgaoRepo.findById.mockResolvedValue(mockOrgao);
    mockItemRepo.findByContrato.mockResolvedValue([]);
    mockExporter.export.mockResolvedValue(Buffer.from('xlsx'));

    await makeUseCase().execute({ ano: 2025, modalidadeNome: 'Pregão' });

    expect(mockContratoRepo.findAll).not.toHaveBeenCalled();
    expect(mockContratoRepo.findWithFilters).toHaveBeenCalledWith(
      expect.objectContaining({ ano: 2025, modalidadeNome: 'Pregão', limite: 99999 }),
    );
  });

  it('should pass all filter fields to findWithFilters', async () => {
    mockContratoRepo.findWithFilters.mockResolvedValue({ data: [], total: 0 });
    mockExporter.export.mockResolvedValue(Buffer.from('xlsx'));

    await makeUseCase().execute({
      ano: 2024,
      modalidadeNome: 'Dispensa',
      dataEncerramentoInicio: '2024-01-01',
      dataEncerramentoFim: '2024-01-31',
      dataPublicacaoInicio: '2024-01-01',
      dataPublicacaoFim: '2024-01-31',
    });

    expect(mockContratoRepo.findWithFilters).toHaveBeenCalledWith(expect.objectContaining({
      ano: 2024,
      modalidadeNome: 'Dispensa',
      dataEncerramentoInicio: '2024-01-01',
      dataEncerramentoFim: '2024-01-31',
      dataPublicacaoInicio: '2024-01-01',
      dataPublicacaoFim: '2024-01-31',
      limite: 99999,
    }));
  });

  it('should build rows with orgao and unidade data', async () => {
    mockContratoRepo.findAll.mockResolvedValue([mockContrato]);
    mockUnidadeRepo.findById.mockResolvedValue(mockUnidade);
    mockOrgaoRepo.findById.mockResolvedValue(mockOrgao);
    mockItemRepo.findByContrato.mockResolvedValue([mockItemComFornecedor]);
    mockFornecedorRepo.findById.mockResolvedValue(mockFornecedor);
    mockExporter.export.mockResolvedValue(Buffer.from('xlsx'));

    await makeUseCase().execute();

    const expectedRow: ItemExportRow = {
      orgao: 'Órgão Teste',
      unidade: 'Unidade Teste',
      municipioUf: 'Cidade/SP',
      dataPublicacao: '2024-01-15',
      dataEncerramento: '2024-02-15',
      modalidade: 'Pregão',
      srp: 'Nao',
      item: 2,
      descricao: 'Item c/ fornecedor',
      quantidade: 5,
      unidadeMedida: 'CX',
      valorUnitarioEstimado: 200,
      valorTotal: 1000,
      valorUnitarioHomologado: 95,
      cnpjFornecedor: '12345678000199',
      razaoSocialFornecedor: 'Fornecedor Teste Ltda',
      observacao: '',
    };

    expect(mockExporter.export).toHaveBeenCalledWith([expectedRow]);
  });

  it('should handle item without fornecedor', async () => {
    mockContratoRepo.findAll.mockResolvedValue([mockContrato]);
    mockUnidadeRepo.findById.mockResolvedValue(mockUnidade);
    mockOrgaoRepo.findById.mockResolvedValue(mockOrgao);
    mockItemRepo.findByContrato.mockResolvedValue([mockItem]);
    mockExporter.export.mockResolvedValue(Buffer.from('xlsx'));

    await makeUseCase().execute();

    expect(mockFornecedorRepo.findById).not.toHaveBeenCalled();
    expect(mockExporter.export).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ cnpjFornecedor: '', razaoSocialFornecedor: '' }),
      ]),
    );
  });

  it('should handle missing unidade gracefully', async () => {
    mockContratoRepo.findAll.mockResolvedValue([mockContrato]);
    mockUnidadeRepo.findById.mockResolvedValue(null);
    mockItemRepo.findByContrato.mockResolvedValue([mockItem]);
    mockExporter.export.mockResolvedValue(Buffer.from('xlsx'));

    await makeUseCase().execute();

    expect(mockOrgaoRepo.findById).not.toHaveBeenCalled();
    expect(mockExporter.export).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ orgao: '', unidade: '', municipioUf: '/' }),
      ]),
    );
  });

  it('should handle missing orgao when unidade exists', async () => {
    mockContratoRepo.findAll.mockResolvedValue([mockContrato]);
    mockUnidadeRepo.findById.mockResolvedValue(mockUnidade);
    mockOrgaoRepo.findById.mockResolvedValue(null);
    mockItemRepo.findByContrato.mockResolvedValue([mockItem]);
    mockExporter.export.mockResolvedValue(Buffer.from('xlsx'));

    await makeUseCase().execute();

    expect(mockOrgaoRepo.findById).toHaveBeenCalled();
    expect(mockExporter.export).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ orgao: '' }),
      ]),
    );
  });

  it('should export rows for multiple contracts', async () => {
    const contrato2 = new Contrato(
      2, 1, 2025, 2, '002/2025', 'Dispensa', 'Presencial',
      'Sim', '2025-01-10', '2025-02-01', '2025-02-20',
    );
    const item2 = new Item(
      3, 2, 1, 'Item contrato 2', 20, 'KG', 50, 1000,
      null, null, null, null, null, null, null, null,
      0, 0, 'NAO_PARTICIPAMOS', null,
    );

    mockContratoRepo.findAll.mockResolvedValue([mockContrato, contrato2]);
    mockUnidadeRepo.findById.mockResolvedValue(mockUnidade);
    mockOrgaoRepo.findById.mockResolvedValue(mockOrgao);
    mockItemRepo.findByContrato.mockImplementation(async (id: number) =>
      id === 1 ? [mockItem] : [item2],
    );
    mockExporter.export.mockResolvedValue(Buffer.from('xlsx'));

    await makeUseCase().execute();

    expect(mockExporter.export).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ item: 1, descricao: 'Item teste' }),
        expect.objectContaining({ item: 1, descricao: 'Item contrato 2' }),
      ]),
    );
    expect((mockExporter.export as ReturnType<typeof vi.fn>).mock.calls[0][0]).toHaveLength(2);
  });
});
