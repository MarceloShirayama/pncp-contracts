import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Contrato } from '../../domain/entities/contrato';
import type { ContratoRepository } from '../../domain/repositories/contrato-repository';
import { ListContratosUseCase } from './list-contratos';

const mockContrato = new Contrato(
  1, 1, 2024, 1, '001/2024', 'Pregão', 'Eletrônico',
  'Nao', '2024-01-15', '2024-02-01', '2024-02-15',
);

const mockRepo: ContratoRepository = {
  findByUnidadeAndSequencial: vi.fn(),
  save: vi.fn(),
  findWithFilters: vi.fn(),
  findById: vi.fn(),
  findAll: vi.fn(),
  findEncerrados: vi.fn(),
};

function makeUseCase(): ListContratosUseCase {
  return new ListContratosUseCase(mockRepo);
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('ListContratosUseCase', () => {
  it('should return paginated results with defaults when no filters', async () => {
    mockRepo.findWithFilters.mockResolvedValue({ data: [mockContrato], total: 1 });

    const result = await makeUseCase().execute();

    expect(mockRepo.findWithFilters).toHaveBeenCalledWith({
      pagina: 1,
      limite: 20,
    });
    expect(result).toEqual({ data: [mockContrato], total: 1, pagina: 1, limite: 20 });
  });

  it('should pass filters and custom pagination', async () => {
    mockRepo.findWithFilters.mockResolvedValue({ data: [], total: 0 });

    await makeUseCase().execute({
      modalidadeNome: 'Pregão',
      ano: 2025,
      pagina: 3,
      limite: 10,
    });

    expect(mockRepo.findWithFilters).toHaveBeenCalledWith({
      modalidadeNome: 'Pregão',
      ano: 2025,
      pagina: 3,
      limite: 10,
    });
  });

  it('should pass all filter fields', async () => {
    mockRepo.findWithFilters.mockResolvedValue({ data: [], total: 0 });

    await makeUseCase().execute({
      orgaoCnpj: '12345678000199',
      numeroCompra: '001/2024',
      codigoUnidade: '001',
      dataEncerramentoInicio: '2024-01-01',
      dataEncerramentoFim: '2024-01-31',
      dataPublicacaoInicio: '2024-01-01',
      dataPublicacaoFim: '2024-01-31',
      sortBy: 'dataPublicacaoPncp',
      sortOrder: 'desc',
    });

    expect(mockRepo.findWithFilters).toHaveBeenCalledWith(expect.objectContaining({
      orgaoCnpj: '12345678000199',
      numeroCompra: '001/2024',
      codigoUnidade: '001',
      dataEncerramentoInicio: '2024-01-01',
      dataEncerramentoFim: '2024-01-31',
      dataPublicacaoInicio: '2024-01-01',
      dataPublicacaoFim: '2024-01-31',
      sortBy: 'dataPublicacaoPncp',
      sortOrder: 'desc',
      pagina: 1,
      limite: 20,
    }));
  });

  it('should return empty list when no contracts match', async () => {
    mockRepo.findWithFilters.mockResolvedValue({ data: [], total: 0 });

    const result = await makeUseCase().execute({ modalidadeNome: 'Dispensa' });

    expect(result.data).toHaveLength(0);
    expect(result.total).toBe(0);
  });
});
