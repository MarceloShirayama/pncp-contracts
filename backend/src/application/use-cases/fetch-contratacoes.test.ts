import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ContratoRepository } from '../../domain/repositories/contrato-repository';
import type { ItemRepository } from '../../domain/repositories/item-repository';
import type { OrgaoRepository } from '../../domain/repositories/orgao-repository';
import type { UnidadeOrgaoRepository } from '../../domain/repositories/unidade-orgao-repository';
import type { PncpApiClient } from '../../infrastructure/http/pncp-api-client';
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
  unidadeOrgao: {
    codigoUnidade: '001',
    nomeUnidade: 'Unidade Teste',
    municipioNome: 'Cidade',
    ufSigla: 'SP',
    ufNome: 'São Paulo',
    codigoIbge: '3550308',
  },
};

const mockOrgaoRepo = {
  findByCnpj: vi.fn(),
  save: vi
    .fn()
    .mockResolvedValue({ id: 1, cnpj: '12345678000199', razaoSocial: 'Orgao Teste', poderId: '1', esferaId: '1' }),
};

const mockUnidadeRepo = {
  findByOrgaoAndCodigo: vi.fn(),
  save: vi.fn().mockResolvedValue({
    id: 1,
    orgaoId: 1,
    codigoUnidade: '001',
    nomeUnidade: 'Unidade Teste',
    municipioNome: 'Cidade',
    ufSigla: 'SP',
    ufNome: 'São Paulo',
    codigoIbge: '3550308',
  }),
};

const mockContratoRepo = {
  findByUnidadeAndSequencial: vi.fn(),
  save: vi.fn().mockResolvedValue({
    id: 1,
    unidadeId: 1,
    anoCompra: 2024,
    sequencialCompra: 1,
    numeroCompra: '001',
    modalidadeNome: 'Pregão',
    modoDisputaNome: 'Eletrônico',
    registroDePreco: 'Nao',
    dataPublicacaoPncp: '2024-01-15',
    dataAberturaProposta: '2024-02-01',
    dataEncerramentoProposta: '2024-02-15',
  }),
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
    mockOrgaoRepo as unknown as OrgaoRepository,
    mockUnidadeRepo as unknown as UnidadeOrgaoRepository,
    mockContratoRepo as unknown as ContratoRepository,
    mockItemRepo as unknown as ItemRepository,
    mockApiClient as unknown as PncpApiClient,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('FetchContratacoesUseCase', () => {
  it('should skip items with null dataEncerramentoProposta', async () => {
    mockApiClient.fetchContratacoes.mockResolvedValue({
      data: [{ ...validItem, dataEncerramentoProposta: null }, validItem],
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
      data: [{ ...validItem, dataEncerramentoProposta: '2024-01-01', dataPublicacaoPncp: '2024-01-15' }, validItem],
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

  it('should filter by srp=Nao — skip contracts with srp=true', async () => {
    mockApiClient.fetchContratacoes.mockResolvedValue({
      data: [
        { ...validItem, srp: true },
        { ...validItem, srp: false },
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
      srp: 'Nao',
    });

    expect(result.totalContratos).toBe(1);
    expect(result.totalIgnorados).toBe(1);
    expect(mockApiClient.fetchItensContratacao).toHaveBeenCalledTimes(1);
  });

  it('should filter by srp=Sim — import all contracts regardless of srp value', async () => {
    mockApiClient.fetchContratacoes.mockResolvedValue({
      data: [
        { ...validItem, srp: true },
        { ...validItem, srp: false },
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
      srp: 'Sim',
    });

    expect(result.totalContratos).toBe(2);
    expect(result.totalIgnorados).toBe(0);
  });

  it('should import all when srp filter is not set', async () => {
    mockApiClient.fetchContratacoes.mockResolvedValue({
      data: [
        { ...validItem, srp: true },
        { ...validItem, srp: false },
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

    expect(result.totalContratos).toBe(2);
    expect(result.totalIgnorados).toBe(0);
  });

  it('should pass uf param to PNCP API when uf filter is set', async () => {
    mockApiClient.fetchContratacoes.mockResolvedValue({
      data: [validItem],
      totalRegistros: 1,
      totalPaginas: 1,
      numeroPagina: 1,
      paginasRestantes: 0,
      empty: false,
    });

    await makeUseCase().execute({
      dataInicial: '2024-01-01',
      dataFinal: '2024-01-31',
      codigoModalidadeContratacao: 1,
      uf: 'SP',
    });

    const params = mockApiClient.fetchContratacoes.mock.calls[0][0] as Record<string, unknown>;
    expect(params.uf).toBe('SP');
  });

  it('should NOT pass uf param when uf filter is not set', async () => {
    mockApiClient.fetchContratacoes.mockResolvedValue({
      data: [validItem],
      totalRegistros: 1,
      totalPaginas: 1,
      numeroPagina: 1,
      paginasRestantes: 0,
      empty: false,
    });

    await makeUseCase().execute({
      dataInicial: '2024-01-01',
      dataFinal: '2024-01-31',
      codigoModalidadeContratacao: 1,
    });

    const params = mockApiClient.fetchContratacoes.mock.calls[0][0] as Record<string, unknown>;
    expect(params.uf).toBeUndefined();
  });
});
