import { describe, it, expect, beforeAll } from 'vitest';
import { PncpApiClient } from '../../src/infrastructure/http/pncp-api-client';

describe('Integração PNCP - fetchItensContratacao (manual)', () => {
  let client: PncpApiClient;

  beforeAll(() => {
    client = new PncpApiClient();
  }, 60000);

  it('deve buscar todos os itens do contrato 45331196000135/2026/96 (587 itens esperados)', async () => {
    const start = Date.now();
    const itens = await client.fetchItensContratacao('45331196000135', 2026, 96);
    const elapsed = (Date.now() - start) / 1000;

    console.log(`\n=== Integração PNCP ===`);
    console.log(`Itens: ${itens.length}`);
    console.log(`Tempo: ${elapsed.toFixed(1)}s`);
    console.log(`Primeiro: #${itens[0]?.numeroItem} - ${itens[0]?.descricao?.substring(0, 60)}`);
    console.log(`Último: #${itens[itens.length - 1]?.numeroItem} - ${itens[itens.length - 1]?.descricao?.substring(0, 60)}`);

    expect(itens.length).toBeGreaterThan(0);
    expect(itens.length).toBe(587);

    // Verifica numeração sequencial sem gaps
    const numeros = itens.map(i => i.numeroItem).sort((a, b) => a - b);
    for (let i = 1; i < numeros.length; i++) {
      expect(numeros[i]).toBe(numeros[i - 1] + 1);
    }
  }, 300000);
});