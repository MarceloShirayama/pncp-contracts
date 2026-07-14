import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FetchContratacoesUseCase } from './fetch-contratacoes';

const validItem = {
  numeroControlePNCP: '123',
  anoCompra: 2024,
  sequencialCompra: 1,
  numeroCompra: '001',
  modalidadeNome: 'Pregão',
  modoDisputaNome: 'Eletrônico',
  srp: false,
  dataPublicacaoPncp: '2024-01-15',
  dataAberturaProposta: '2024-02-01',
  dataEncerramentoProposta: '2024-02-15',
  objetoCompra: 'Objeto de teste',
  processo: '001/2024',
  valorTotalEstimado: 10000,
  valorTotalHomologado: 9500,
  orgaoEntidade: { cnpj: '12345678000199', razaoSocial: 'Orgao Teste', poderId: 1, esferaId: 1 },
  unidadeOrgao: { codigoUnidade: '001', nomeUnidade: 'Unidade Teste', municipioNome: 'Cidade', ufSigla: 'SP', ufNome: 'São Paulo', codigoIbge: '3550308' },
};

const mockOrgaoRepo = {
  findByCnpj: vi.fn(),
  save: vi.fn().mockResolvedValue({ id: 1, cnpj: '12345678000199', razaoSocial: 'Orgao Teste', poderId: '1', esferaId: '1' }),
};

const mockUnidadeRepo = {
  findByOrgaoAndCodigo: vi.fn(),
  save: vi.fn().mockResolvedValue({ id: 1, orgaoId: 1, codigoUnidade: '001', nomeUnidade: 'Unidade Teste', municipioNome: 'Cidade', ufSigla: 'SP', ufNome: 'São Paulo', codigoIbge: '3550308' }),
};

const mockContratoRepo = {
  findByUnidadeAndSequencial: vi.fn(),
  save: vi.fn().mockResolvedValue({ id: 1, unidadeId: 1, anoCompra: 2024, sequencialCompra: 1, numeroCompra: '001', modalidadeNome: 'Pregão', modoDisputaNome: 'Eletrônico', registroDePreco: 'Nao', dataPublicacaoPncp: '2024-01-15', dataAberturaProposta: '2024-02-01', dataEncerramentoProposta: '2024-02-15' }),
};

const mockItemRepo = {
  save: vi.fn(),
};

const mockApiClient = {
  fetchContratacoes: vi.fn(),
  fetchItensContratacao: vi.fn().mockResolvedValue([]),
  fetchResultadosItem: vi.fn(),
};

function makeUseCase(): FetchContratacoesUseCase {
  return new FetchContratacoesUseCase(
    mockOrgaoRepo as any,
    mockUnidadeRepo as any,
    mockContratoRepo as any,
    mockItemRepo as any,
    mockApiClient as any,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('FetchContratacoesUseCase', () => {
  it('should skip items with null dataEncerramentoProposta', async () => {
    mockApiClient.fetchContratacoes.mockResolvedValue({
      data: [
        { ...validItem, dataEncerramentoProposta: null },
        validItem,
      ],
      totalRegistros: 2,
      totalPaginas: 1,
      numeroPagina: 1,
      paginasRestantes: 0,
      empty: false,
    });

    const result = await makeUseCase().execute({
      dataInicial: '2024-01-01',
      dataFinal: '2024-01-31',
      codigoModalidadeContratacao: 1,
    });

    expect(result.totalContratos).toBe(1);
    expect(result.totalIgnorados).toBe(1);
  });

  it('should skip items where dataEncerramentoProposta < dataPublicacaoPncp', async () => {
    mockApiClient.fetchContratacoes.mockResolvedValue({
      data: [
        { ...validItem, dataEncerramentoProposta: '2024-01-01', dataPublicacaoPncp: '2024-01-15' },
        validItem,
      ],
      totalRegistros: 2,
      totalPaginas: 1,
      numeroPagina: 1,
      paginasRestantes: 0,
      empty: false,
    });

    const result = await makeUseCase().execute({
      dataInicial: '2024-01-01',
      dataFinal: '2024-01-31',
      codigoModalidadeContratacao: 1,
    });

    expect(result.totalContratos).toBe(1);
    expect(result.totalIgnorados).toBe(1);
  });

  it('should NOT skip valid items', async () => {
    mockApiClient.fetchContratacoes.mockResolvedValue({
      data: [validItem, validItem],
      totalRegistros: 2,
      totalPaginas: 1,
      numeroPagina: 1,
      paginasRestantes: 0,
      empty: false,
    });

    const result = await makeUseCase().execute({
      dataInicial: '2024-01-01',
      dataFinal: '2024-01-31',
      codigoModalidadeContratacao: 1,
    });

    expect(result.totalContratos).toBe(2);
    expect(result.totalIgnorados).toBe(0);
  });
});
