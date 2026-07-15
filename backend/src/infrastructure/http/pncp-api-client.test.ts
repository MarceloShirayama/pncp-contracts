import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PncpApiClient } from './pncp-api-client';

beforeEach(() => {
  globalThis.fetch = vi.fn();
  vi.spyOn(globalThis, 'setTimeout').mockImplementation(((fn: (...args: unknown[]) => void) => {
    fn();
    return 0;
  }) as never);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('PncpApiClient', () => {
  let client: PncpApiClient;

  beforeEach(() => {
    client = new PncpApiClient();
  });

  const createMockResponse = (status: number, body?: object, headers?: Record<string, string>) => {
    return new Response(JSON.stringify(body ?? {}), {
      status,
      headers: { 'Content-Type': 'application/json', ...headers },
    });
  };

  describe('fetchItensContratacao', () => {
    it('should fetch all items until 404', async () => {
      const item1 = {
        numeroItem: 1,
        descricao: 'Item 1',
        materialOuServico: 'M',
        materialOuServicoNome: 'Material',
        quantidade: 1,
        unidadeMedida: 'UN',
        valorUnitarioEstimado: 10,
        valorTotal: 10,
        situacaoCompraItemId: 1,
        situacaoCompraItemNome: 'Aberto',
        criterioJulgamentoId: 1,
        criterioJulgamentoNome: 'Menor Preço',
        temResultado: false,
        orcamentoSigiloso: false,
        itemCategoriaId: 1,
        itemCategoriaNome: 'Cat 1',
        tipoBeneficioId: 1,
        tipoBeneficioNome: 'Nenhum',
        incentivoProdutivoBasico: false,
        dataInclusao: '2024-01-01',
        dataAtualizacao: '2024-01-01',
        exigenciaConteudoNacional: false,
      };
      const item2 = { ...item1, numeroItem: 2, descricao: 'Item 2' };
      const item3 = { ...item1, numeroItem: 3, descricao: 'Item 3' };

      vi.mocked(fetch)
        .mockResolvedValueOnce(createMockResponse(200, item1))
        .mockResolvedValueOnce(createMockResponse(200, item2))
        .mockResolvedValueOnce(createMockResponse(200, item3))
        .mockResolvedValueOnce(createMockResponse(404));

      const result = await client.fetchItensContratacao('12345678000199', 2026, 96);

      expect(result).toHaveLength(3);
      expect(result[0].numeroItem).toBe(1);
      expect(result[1].numeroItem).toBe(2);
      expect(result[2].numeroItem).toBe(3);
      expect(fetch).toHaveBeenCalledTimes(4);
    });

    it('should return empty array when first item returns 404', async () => {
      vi.mocked(fetch).mockResolvedValueOnce(createMockResponse(404));

      const result = await client.fetchItensContratacao('12345678000199', 2026, 96);

      expect(result).toHaveLength(0);
      expect(fetch).toHaveBeenCalledTimes(1);
    });

    it('should retry on 429 and continue', async () => {
      const item1 = {
        numeroItem: 1,
        descricao: 'Item 1',
        materialOuServico: 'M',
        materialOuServicoNome: 'Material',
        quantidade: 1,
        unidadeMedida: 'UN',
        valorUnitarioEstimado: 10,
        valorTotal: 10,
        situacaoCompraItemId: 1,
        situacaoCompraItemNome: 'Aberto',
        criterioJulgamentoId: 1,
        criterioJulgamentoNome: 'Menor Preço',
        temResultado: false,
        orcamentoSigiloso: false,
        itemCategoriaId: 1,
        itemCategoriaNome: 'Cat 1',
        tipoBeneficioId: 1,
        tipoBeneficioNome: 'Nenhum',
        incentivoProdutivoBasico: false,
        dataInclusao: '2024-01-01',
        dataAtualizacao: '2024-01-01',
        exigenciaConteudoNacional: false,
      };
      const item2 = { ...item1, numeroItem: 2, descricao: 'Item 2' };

      vi.mocked(fetch)
        .mockResolvedValueOnce(createMockResponse(429, {}, { 'Retry-After': '1' }))
        .mockResolvedValueOnce(createMockResponse(200, item1))
        .mockResolvedValueOnce(createMockResponse(200, item2))
        .mockResolvedValueOnce(createMockResponse(404));

      const result = await client.fetchItensContratacao('12345678000199', 2026, 96);

      expect(result).toHaveLength(2);
      expect(fetch).toHaveBeenCalledTimes(4);
    });

    it('should throw on 500 after retries exhausted', async () => {
      vi.mocked(fetch).mockResolvedValue(createMockResponse(500));

      await expect(client.fetchItensContratacao('12345678000199', 2026, 96)).rejects.toThrow(
        'HTTP 500 after 10 retries',
      );
    });

    it('should throw on 400 bad request', async () => {
      vi.mocked(fetch).mockResolvedValue(createMockResponse(400, {}, { 'Content-Type': 'application/json' }));

      await expect(client.fetchItensContratacao('12345678000199', 2026, 96)).rejects.toThrow(
        'Falha ao buscar item 1: 400',
      );
    });

    it('should skip empty response body', async () => {
      const item1 = {
        numeroItem: 1,
        descricao: 'Item 1',
        materialOuServico: 'M',
        materialOuServicoNome: 'Material',
        quantidade: 1,
        unidadeMedida: 'UN',
        valorUnitarioEstimado: 10,
        valorTotal: 10,
        situacaoCompraItemId: 1,
        situacaoCompraItemNome: 'Aberto',
        criterioJulgamentoId: 1,
        criterioJulgamentoNome: 'Menor Preço',
        temResultado: false,
        orcamentoSigiloso: false,
        itemCategoriaId: 1,
        itemCategoriaNome: 'Cat 1',
        tipoBeneficioId: 1,
        tipoBeneficioNome: 'Nenhum',
        incentivoProdutivoBasico: false,
        dataInclusao: '2024-01-01',
        dataAtualizacao: '2024-01-01',
        exigenciaConteudoNacional: false,
      };
      const item2 = { ...item1, numeroItem: 2, descricao: 'Item 2' };

      vi.mocked(fetch)
        .mockResolvedValueOnce(createMockResponse(200, item1))
        .mockResolvedValueOnce(new Response('', { status: 200 }))
        .mockResolvedValueOnce(createMockResponse(200, item2))
        .mockResolvedValueOnce(createMockResponse(404));

      const result = await client.fetchItensContratacao('12345678000199', 2026, 96);

      expect(result).toHaveLength(2);
    });

    it('should warn when MAX_ITEMS limit is reached', async () => {
      const consoleWarn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const item = {
        numeroItem: 1,
        descricao: 'Item',
        materialOuServico: 'M',
        materialOuServicoNome: 'Material',
        quantidade: 1,
        unidadeMedida: 'UN',
        valorUnitarioEstimado: 10,
        valorTotal: 10,
        situacaoCompraItemId: 1,
        situacaoCompraItemNome: 'Aberto',
        criterioJulgamentoId: 1,
        criterioJulgamentoNome: 'Menor Preço',
        temResultado: false,
        orcamentoSigiloso: false,
        itemCategoriaId: 1,
        itemCategoriaNome: 'Cat 1',
        tipoBeneficioId: 1,
        tipoBeneficioNome: 'Nenhum',
        incentivoProdutivoBasico: false,
        dataInclusao: '2024-01-01',
        dataAtualizacao: '2024-01-01',
        exigenciaConteudoNacional: false,
      };

      // Mock 2000 successful responses (MAX_ITEMS)
      for (let i = 1; i <= 2000; i++) {
        vi.mocked(fetch).mockResolvedValueOnce(createMockResponse(200, { ...item, numeroItem: i }));
      }
      // Never returns 404
      vi.mocked(fetch).mockResolvedValue(createMockResponse(200, { ...item, numeroItem: 2001 }));

      await client.fetchItensContratacao('12345678000199', 2026, 96);

      expect(consoleWarn).toHaveBeenCalledWith(expect.stringContaining('Atingiu limite de 2000 itens'));
      consoleWarn.mockRestore();
    });
  });
});
