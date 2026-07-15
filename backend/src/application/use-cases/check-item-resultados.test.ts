import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Item } from '../../domain/entities/item';
import type { ContratoEncerrado } from '../../domain/repositories/contrato-repository';
import type { ContratoRepository } from '../../domain/repositories/contrato-repository';
import type { FornecedorRepository } from '../../domain/repositories/fornecedor-repository';
import type { ItemRepository } from '../../domain/repositories/item-repository';
import type { PncpApiClient, PncpResultadoDto } from '../../infrastructure/http/pncp-api-client';
import { CheckItemResultadosUseCase } from './check-item-resultados';

const mockContratoEncerrado: ContratoEncerrado = {
  contratoId: 1,
  unidadeId: 1,
  anoCompra: 2024,
  sequencialCompra: 1,
  orgaoCnpj: '12345678000199',
  dataEncerramentoProposta: '2024-02-15',
};

const mockItemNoResultado: Item = new Item(
  1,
  1,
  1,
  'Item teste',
  10,
  'UN',
  100,
  1000,
  null,
  null,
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
);

const mockResultado: PncpResultadoDto = {
  niFornecedor: '12.345.678/0001-99',
  nomeRazaoSocialFornecedor: 'Fornecedor Teste Ltda',
  quantidadeHomologada: 10,
  valorUnitarioHomologado: 95,
};

const mockFornecedor = {
  id: 1,
  ni: '12345678000199',
  razaoSocial: 'Fornecedor Teste Ltda',
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockFornecedorRepo = {
  findByNi: vi.fn(),
  findById: vi.fn(),
  save: vi.fn(),
};

const mockItemRepo = {
  findByContrato: vi.fn(),
  findById: vi.fn(),
  save: vi.fn(),
  update: vi.fn(),
};

const mockContratoRepo = {
  findEncerrados: vi.fn(),
};

const mockApiClient = {
  fetchResultadosItem: vi.fn(),
};

function makeUseCase(): CheckItemResultadosUseCase {
  return new CheckItemResultadosUseCase(
    mockContratoRepo as unknown as ContratoRepository,
    mockItemRepo as unknown as ItemRepository,
    mockFornecedorRepo as unknown as FornecedorRepository,
    mockApiClient as unknown as PncpApiClient,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('CheckItemResultadosUseCase', () => {
  it('should create new Fornecedor and link to item when resultado found', async () => {
    mockContratoRepo.findEncerrados.mockResolvedValue([mockContratoEncerrado]);
    mockItemRepo.findByContrato.mockResolvedValue([mockItemNoResultado]);
    mockApiClient.fetchResultadosItem.mockResolvedValue([mockResultado]);
    mockFornecedorRepo.findByNi.mockResolvedValue(null);
    mockFornecedorRepo.save.mockResolvedValue(mockFornecedor);
    mockItemRepo.update.mockResolvedValue({ ...mockItemNoResultado, fornecedorId: 1 });

    const result = await makeUseCase().execute();

    expect(mockFornecedorRepo.findByNi).toHaveBeenCalledWith('12345678000199');
    expect(mockFornecedorRepo.save).toHaveBeenCalled();
    expect(mockItemRepo.update).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCompra: 'NAO_GANHAMOS',
        fornecedorId: 1,
      }),
    );
    expect(result.totalItensAtualizados).toBe(1);
    expect(result.totalItensMeuCnpj).toBe(0);
  });

  it('should reuse existing Fornecedor when ni already exists', async () => {
    mockContratoRepo.findEncerrados.mockResolvedValue([mockContratoEncerrado]);
    mockItemRepo.findByContrato.mockResolvedValue([mockItemNoResultado]);
    mockApiClient.fetchResultadosItem.mockResolvedValue([mockResultado]);
    mockFornecedorRepo.findByNi.mockResolvedValue(mockFornecedor);
    mockItemRepo.update.mockResolvedValue({ ...mockItemNoResultado, fornecedorId: 1 });

    const result = await makeUseCase().execute();

    expect(mockFornecedorRepo.findByNi).toHaveBeenCalledWith('12345678000199');
    expect(mockFornecedorRepo.save).not.toHaveBeenCalled();
    expect(mockItemRepo.update).toHaveBeenCalledWith(expect.objectContaining({ fornecedorId: 1 }));
    expect(result.totalItensAtualizados).toBe(1);
  });

  it('should set HOMOLOGADO when ni matches MINHA_EMPRESA_CNPJ', async () => {
    process.env.MINHA_EMPRESA_CNPJ = '12.345.678/0001-99';

    mockContratoRepo.findEncerrados.mockResolvedValue([mockContratoEncerrado]);
    mockItemRepo.findByContrato.mockResolvedValue([mockItemNoResultado]);
    mockApiClient.fetchResultadosItem.mockResolvedValue([mockResultado]);
    mockFornecedorRepo.findByNi.mockResolvedValue(mockFornecedor);
    mockItemRepo.update.mockResolvedValue({ ...mockItemNoResultado, fornecedorId: 1, statusCompra: 'HOMOLOGADO' });

    const result = await makeUseCase().execute();

    expect(mockItemRepo.update).toHaveBeenCalledWith(expect.objectContaining({ statusCompra: 'HOMOLOGADO' }));
    expect(result.totalItensMeuCnpj).toBe(1);
  });

  it('should skip items that already have fornecedorId', async () => {
    const itemComFornecedor = new Item(
      1,
      1,
      1,
      'Item teste',
      10,
      'UN',
      100,
      1000,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      0,
      0,
      'NAO_PARTICIPAMOS',
      5,
    );

    mockContratoRepo.findEncerrados.mockResolvedValue([mockContratoEncerrado]);
    mockItemRepo.findByContrato.mockResolvedValue([itemComFornecedor]);

    const result = await makeUseCase().execute();

    expect(mockApiClient.fetchResultadosItem).not.toHaveBeenCalled();
    expect(result.totalItensVerificados).toBe(0);
    expect(result.totalItensAtualizados).toBe(0);
  });

  it('should skip items with status different from NAO_PARTICIPAMOS', async () => {
    const itemHomologado = new Item(
      1,
      1,
      1,
      'Item teste',
      10,
      'UN',
      100,
      1000,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      0,
      0,
      'HOMOLOGADO',
      null,
    );

    mockContratoRepo.findEncerrados.mockResolvedValue([mockContratoEncerrado]);
    mockItemRepo.findByContrato.mockResolvedValue([itemHomologado]);

    const result = await makeUseCase().execute();

    expect(mockApiClient.fetchResultadosItem).not.toHaveBeenCalled();
    expect(result.totalItensVerificados).toBe(0);
  });

  it('should not create Fornecedor when niFornecedor is empty', async () => {
    const resultadoSemNi: PncpResultadoDto = {
      niFornecedor: '',
      nomeRazaoSocialFornecedor: 'Sem NI',
      quantidadeHomologada: 10,
      valorUnitarioHomologado: 95,
    };

    mockContratoRepo.findEncerrados.mockResolvedValue([mockContratoEncerrado]);
    mockItemRepo.findByContrato.mockResolvedValue([mockItemNoResultado]);
    mockApiClient.fetchResultadosItem.mockResolvedValue([resultadoSemNi]);
    mockItemRepo.update.mockResolvedValue({ ...mockItemNoResultado, statusCompra: 'NAO_GANHAMOS', fornecedorId: null });

    const result = await makeUseCase().execute();

    expect(mockFornecedorRepo.findByNi).not.toHaveBeenCalled();
    expect(mockFornecedorRepo.save).not.toHaveBeenCalled();
    expect(mockItemRepo.update).toHaveBeenCalledWith(expect.objectContaining({ fornecedorId: null }));
    expect(result.totalItensAtualizados).toBe(1);
  });

  it('should handle api errors gracefully and continue', async () => {
    mockContratoRepo.findEncerrados.mockResolvedValue([mockContratoEncerrado]);
    mockItemRepo.findByContrato.mockResolvedValue([mockItemNoResultado]);
    mockApiClient.fetchResultadosItem.mockRejectedValue(new Error('API error'));

    const result = await makeUseCase().execute();

    expect(result.erros.length).toBe(1);
    expect(result.erros[0]).toContain('API error');
    expect(result.totalItensVerificados).toBe(1);
    expect(result.totalItensAtualizados).toBe(0);
  });

  it('should handle empty resultados array', async () => {
    mockContratoRepo.findEncerrados.mockResolvedValue([mockContratoEncerrado]);
    mockItemRepo.findByContrato.mockResolvedValue([mockItemNoResultado]);
    mockApiClient.fetchResultadosItem.mockResolvedValue([]);

    const result = await makeUseCase().execute();

    expect(mockItemRepo.update).not.toHaveBeenCalled();
    expect(result.totalItensVerificados).toBe(1);
    expect(result.totalItensAtualizados).toBe(0);
  });
});
